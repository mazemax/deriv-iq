import { NextRequest, NextResponse } from 'next/server'
import { runWorkflow } from '@/lib/agents/stock-workflow'
import { createClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'
export const maxDuration = 60 // Allow up to 60 seconds for complex queries

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface ChatRequest {
  messages: ChatMessage[]
}

/**
 * POST /api/chat
 * 
 * Accepts a conversation history and runs the DerivIQ workflow.
 * Returns a formatted response with research and trading recommendations.
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Parse request body
    const body = await request.json() as ChatRequest
    const { messages } = body

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: 'No messages provided' },
        { status: 400 }
      )
    }

    // Get the latest user message
    const latestUserMessage = [...messages].reverse().find(m => m.role === 'user')
    
    if (!latestUserMessage) {
      return NextResponse.json(
        { error: 'No user message found' },
        { status: 400 }
      )
    }

    // Get or create chat session
    let sessionId: string | null = null
    
    // Try to find an active session (most recent)
    const { data: existingSessions } = await supabase
      .from('ai_chat_sessions')
      .select('id')
      .eq('user_id', user.id)
      .order('last_message_at', { ascending: false })
      .limit(1)
    
    if (existingSessions && existingSessions.length > 0) {
      sessionId = existingSessions[0].id
    } else {
      // Create new session
      const { data: newSession, error: sessionError } = await supabase
        .from('ai_chat_sessions')
        .insert({
          user_id: user.id,
          title: latestUserMessage.content.substring(0, 50) + '...',
        })
        .select('id')
        .single()
      
      if (sessionError) {
        console.error('[API] Error creating chat session:', sessionError)
      } else {
        sessionId = newSession.id
      }
    }

    // Save user message to database
    if (sessionId) {
      const { error: userMessageError } = await supabase
        .from('ai_chat_messages')
        .insert({
          session_id: sessionId,
          role: 'user',
          content: latestUserMessage.content,
        })
      
      if (userMessageError) {
        console.error('[API] Error saving user message:', userMessageError)
      }
    }

    // Check if OPENAI_API_KEY is configured
    if (!process.env.OPENAI_API_KEY) {
      console.error('[API] OPENAI_API_KEY is not configured')
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      )
    }

    // Run the DerivIQ workflow
    console.log('[API] Running workflow for query:', latestUserMessage.content)
    const result = await runWorkflow({
      input_as_text: latestUserMessage.content,
    })

    console.log('[API] Workflow completed successfully')

    // Format the response for the frontend
    const research = result.research?.output_parsed?.research_summary || 'Research data unavailable'
    const decisions = result.decision?.output_parsed?.data || []

    // Build a formatted markdown response
    let response = `## 📊 Stock Research & Analysis\n\n${research}\n\n`

    if (decisions.length > 0) {
      response += `## 💼 Trading Recommendations\n\n`
      
      decisions.forEach((decision, index) => {
        response += `### ${decision.stock}\n\n`
        response += `**Current View:** ${decision.current_view}\n\n`
        response += `**Suggested Action:** ${decision.suggested_action}\n\n`
        response += `**Key Reasons:**\n${decision.key_reasons}\n\n`
        response += `**Risk Factors:**\n${decision.risk_factors}\n\n`
        
        if (index < decisions.length - 1) {
          response += `---\n\n`
        }
      })
    }

    response += `\n---\n\n*⚠️ Disclaimer: This analysis is for educational purposes only and does not constitute financial advice. Always do your own research and consult with a financial advisor before making investment decisions.*`

    // Save assistant response to database
    if (sessionId) {
      const { error: assistantMessageError } = await supabase
        .from('ai_chat_messages')
        .insert({
          session_id: sessionId,
          role: 'assistant',
          content: response,
        })
      
      if (assistantMessageError) {
        console.error('[API] Error saving assistant message:', assistantMessageError)
      }

      // Update session's last_message_at timestamp
      const { error: updateSessionError } = await supabase
        .from('ai_chat_sessions')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', sessionId)
      
      if (updateSessionError) {
        console.error('[API] Error updating session timestamp:', updateSessionError)
      }
    }

    // Create a streaming response
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          // Stream the response in chunks for better UX
          const encoder = new TextEncoder()
          const chunks = response.split('\n')
          
          for (const chunk of chunks) {
            controller.enqueue(encoder.encode(chunk + '\n'))
            // Small delay between chunks for smooth streaming
            await new Promise(resolve => setTimeout(resolve, 10))
          }
          
          controller.close()
        } catch (error) {
          console.error('[API] Error streaming response:', error)
          controller.error(error)
        }
      },
    })

    // Return the streaming response
    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })

  } catch (error) {
    console.error('[API] Error in chat route:', error)
    
    // Return error response
    return NextResponse.json(
      { 
        error: error instanceof Error ? error.message : 'Internal server error',
        details: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    )
  }
}

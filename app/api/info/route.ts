import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { getAlphaVantageMCPTools } from '@/lib/mcp/alpha-vantage'
import { generateInfographic, InfographicType } from '@/lib/replicate'
import { guardrail } from '@/lib/guardrails'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'
export const maxDuration = 60 // Allow up to 60 seconds for generation pipeline

// System prompt for data interpretation
const DATA_INTERPRETER_PROMPT = `You are DerivIQ's data analyst.
Your job is to use the available Alpha Vantage MCP tools to fetch
financial market data based on the user's query, then produce a
structured summary of the data.

RULES:
- EXPLAIN only. No predictions. No buy/sell signals.
- Focus on what HAPPENED, not what WILL happen.
- Include specific numbers, percentages, and timeframes.
- Output a JSON object with: { summary, dataPoints, highlights }`

// System prompt for image prompt generation with type-specific guidance
const IMAGE_PROMPT_GENERATOR = `Create a detailed FLUX image generation prompt for a professional financial infographic.

You will receive:
1. The infographic type (market-move, risk-analysis, weekly-summary, pattern-spotlight, or behavioural-insight)
2. Market data analysis with specific numbers and insights
3. The user's original query

Your task is to create a FLUX prompt that will generate an actual infographic image with data visualization.

TYPE-SPECIFIC TEMPLATES:

For MARKET-MOVE:
- Title: "Understanding Market Moves" or symbol-specific title
- Large central display: Symbol pair and percentage change (e.g., "EUR/USD +0.4%")
- Context box: Event or reason (e.g., "Following NFP Release")
- Line chart or candlestick chart showing the movement over time
- Data panels with: Open, Close, High, Low, Volume
- Timeline indicator showing the specific period
- Color coding: Green for gains, red for losses

For WEEKLY-SUMMARY:
- Title: "Weekly Market Summary" or "Top Movers This Week"
- Multiple rows showing top 5 movers with mini charts
- Each row: Symbol | Mini chart | Percentage change | Direction arrow
- Date range header (e.g., "Feb 7-14, 2026")
- Summary statistics panel

For RISK-ANALYSIS:
- Title: "Portfolio Risk Analysis"
- Heat map visualization with color gradient (green=low, yellow=medium, red=high volatility)
- Position boxes with symbol, size, and risk score
- Legend explaining the color coding
- Key metrics panel: Total exposure, highest risk asset, diversification score

For PATTERN-SPOTLIGHT:
- Title: Pattern name (e.g., "Double Bottom Pattern: GBP/USD")
- Large annotated chart showing the pattern formation
- Pattern lines/markers overlaid on candlesticks
- Explanation boxes pointing to key pattern features
- Support/resistance levels marked
- Pattern completion percentage or status

For BEHAVIOURAL-INSIGHT:
- Title: "Trading Patterns & Insights"
- Visual breakdown of trading habits (pie charts, bar graphs)
- Time-of-day activity heatmap
- Win rate statistics
- Most traded assets with frequency

DESIGN REQUIREMENTS (ALL TYPES):
- Dark background: #0f0f0f to #1a1a1a
- Primary accent: Teal/cyan #00A79D for highlights and important data
- Text: White (#FFFFFF) for main text, gray (#888888) for secondary
- Typography: Modern sans-serif, clear hierarchy
- Layout: Grid-based with clear sections
- Data visualization: Use charts, graphs, bars, gradients appropriately
- Branding: "Deriv" logo in corner or bottom
- Attribution: "Source: Alpha Vantage" in small text at bottom
- Professional infographic style, NOT a generic illustration

CONTENT RULES:
- Use EXACT numbers from the analysis (prices, percentages, dates)
- Past tense only: "moved +0.4%" NOT "will move"
- No prediction arrows or "BUY/SELL" labels
- Focus on WHAT HAPPENED, not what will happen
- Data-driven visual storytelling

OUTPUT FORMAT:
Provide ONLY the complete FLUX prompt text that describes the infographic image to be generated. Be extremely detailed about the layout, data placement, colors, and visual elements.`

/**
 * POST /api/info
 * 
 * Generates an AI-powered infographic from market data
 */
export async function POST(req: NextRequest) {
  try {
    const { query, type = 'market-move' } = (await req.json()) as {
      query: string
      type?: InfographicType
    }

    console.log('[API /info] POST request:', { query, type })
    console.log('[DEBUG] Environment check:', {
      hasAlphaVantage: !!process.env.ALPHA_VANTAGE_MCP_URL,
      alphaVantagePrefix: process.env.ALPHA_VANTAGE_MCP_URL?.substring(0, 40),
      hasReplicate: !!process.env.REPLICATE_API_TOKEN,
      replicatePrefix: process.env.REPLICATE_API_TOKEN?.substring(0, 10),
      hasOpenAI: !!process.env.OPENAI_API_KEY,
      openAIPrefix: process.env.OPENAI_API_KEY?.substring(0, 10),
    })

    // ─── Step 1: Input Guardrail ───
    console.log('[DEBUG] Step 1: Starting guardrail validation')
    const inputValidation = await guardrail.validateInput(query)
    if (inputValidation.blocked) {
      console.log('[API /info] Input blocked by guardrail')
      return NextResponse.json(
        {
          error:
            'I can only create infographics that explain market data — not predict future prices.',
          suggestion: inputValidation.suggestion,
        },
        { status: 400 }
      )
    }
    console.log('[DEBUG] Step 1 complete: Guardrail passed')

    // ─── Step 2: Connect to Alpha Vantage MCP Server ───
    console.log('[DEBUG] Step 2: Connecting to Alpha Vantage MCP (HTTP)...')
    const { tools: avTools, close: closeMCP } =
      await getAlphaVantageMCPTools()
    console.log('[DEBUG] Step 2 complete: MCP connected, tool count:', Object.keys(avTools).length)

    try {
      // ─── Step 3: Fetch & Interpret Data via LLM + MCP Tools ───
      console.log('[DEBUG] Step 3: Fetching market data via LLM + MCP tools...')
      const startTime = Date.now()
      const { text: dataAnalysis } = await generateText({
        model: openai('gpt-4o'),
        system: DATA_INTERPRETER_PROMPT,
        prompt: `User query: "${query}"\nInfographic type: ${type}\n\nUse the available tools to fetch relevant market data, then provide your structured analysis.`,
        tools: {
          ...avTools,
        },
        maxSteps: 5, // Allow multiple tool calls for complex queries
      })

      console.log('[DEBUG] Step 3 complete: Data analysis done in', Date.now() - startTime, 'ms, length:', dataAnalysis.length)

      // ─── Step 4: Guardrail Post-check on Data Analysis ───
      console.log('[DEBUG] Step 4: Validating output...')
      const outputValidation = await guardrail.validateOutput(dataAnalysis)
      const safeAnalysis = outputValidation.safe
        ? dataAnalysis
        : outputValidation.sanitised

      console.log('[DEBUG] Step 4 complete: Output validated, safe:', outputValidation.safe)

      // ─── Step 5: Generate Image Prompt ───
      console.log('[DEBUG] Step 5: Generating image prompt...')
      const promptStartTime = Date.now()
      const { text: imagePrompt } = await generateText({
        model: openai('gpt-4o'),
        system: IMAGE_PROMPT_GENERATOR,
        prompt: `Infographic Type: ${type}

Market Data Analysis:
${safeAnalysis}

User's Original Query: "${query}"

Based on the above market data analysis, create a comprehensive FLUX image generation prompt that will produce a professional financial infographic. The infographic must visually represent the specific data points, numbers, and insights from the analysis above.

Remember: The image should tell the data story visually - include charts, graphs, price levels, percentages, and timeframes from the analysis.`,
      })

      console.log('[DEBUG] Step 5 complete: Image prompt generated in', Date.now() - promptStartTime, 'ms, length:', imagePrompt.length)

      // ─── Step 6: Generate Infographic via Replicate FLUX ───
      console.log('[DEBUG] Step 6: Generating infographic via FLUX...')
      const fluxStartTime = Date.now()
      const { imageUrl } = await generateInfographic({
        prompt: imagePrompt,
        type,
      })

      console.log('[DEBUG] Step 6 complete: Infographic generated in', Date.now() - fluxStartTime, 'ms, URL:', imageUrl.substring(0, 80))

      // ─── Step 7: Store in Supabase ───
      console.log('[DEBUG] Step 7: Storing in Supabase...')
      const supabase = await createClient()

      // Try to upload image to Supabase Storage
      let finalImageUrl = imageUrl // Default to Replicate URL
      
      try {
        const imageResponse = await fetch(imageUrl)
        if (!imageResponse.ok) {
          throw new Error(`Failed to fetch image from Replicate: ${imageResponse.status}`)
        }
        
        const imageBlob = await imageResponse.blob()
        const fileName = `${type}-${Date.now()}.png`

        // Check if bucket exists by trying to list files
        const { data: bucketCheck, error: bucketError } = await supabase.storage
          .from('infographics')
          .list('', { limit: 1 })

        if (bucketError) {
          console.warn('[API /info] Supabase storage bucket not accessible:', bucketError.message)
          console.warn('[API /info] Using Replicate URL directly. Please create the "infographics" bucket in Supabase Dashboard.')
        } else {
          // Bucket exists, proceed with upload
          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('infographics')
            .upload(fileName, imageBlob, { contentType: 'image/png', upsert: false })

          if (uploadError) {
            console.warn('[API /info] Storage upload error:', uploadError.message)
            console.warn('[API /info] Falling back to Replicate URL')
          } else {
            console.log('[API /info] Storage upload successful:', uploadData.path)
            
            // Get public URL
            const { data: { publicUrl } } = supabase.storage
              .from('infographics')
              .getPublicUrl(fileName)

            console.log('[API /info] Supabase public URL:', publicUrl)
            finalImageUrl = publicUrl
          }
        }
      } catch (storageError) {
        console.warn('[API /info] Storage operation failed:', storageError)
        console.warn('[API /info] Using Replicate URL directly')
      }

      console.log('[DEBUG] Step 7a complete: Final image URL:', finalImageUrl.substring(0, 80))

      // Save metadata to infographics table
      const { error: dbError } = await supabase.from('infographics').insert({
        type,
        prompt: imagePrompt,
        image_url: finalImageUrl,
        source_data: { query, analysis: safeAnalysis },
      })

      if (dbError) {
        console.error('[API /info] Database insert error:', dbError)
      }

      console.log('[DEBUG] Step 7b complete: Database save', dbError ? 'failed' : 'successful')

      // ─── Step 8: Cleanup & Respond ───
      await closeMCP()

      console.log('[DEBUG] Step 8 complete: Request completed successfully')

      return NextResponse.json({
        imageUrl: finalImageUrl,
        analysis: safeAnalysis,
        prompt: imagePrompt,
        type,
        debug: {
          fullPrompt: imagePrompt, // Include full prompt for debugging
          promptLength: imagePrompt.length,
        }
      })
    } finally {
      // Ensure MCP connection is closed
      await closeMCP()
    }
  } catch (error) {
    console.error('[API /info] ❌ ERROR CAUGHT:', error)
    console.error('[API /info] Error type:', error instanceof Error ? error.constructor.name : typeof error)
    console.error('[API /info] Error message:', error instanceof Error ? error.message : String(error))
    console.error('[API /info] Error stack:', error instanceof Error ? error.stack : 'No stack trace')
    
    // More specific error message based on error type
    let errorMessage = 'Failed to generate infographic. Please try again.'
    let errorDetails: any = {}
    
    if (error instanceof Error) {
      errorDetails.message = error.message
      errorDetails.stack = error.stack
      
      // Check for specific error patterns
      if (error.message.includes('Alpha Vantage MCP')) {
        errorMessage = `Market data service error: ${error.message}`
        errorDetails.service = 'alpha-vantage'
      } else if (error.message.includes('REPLICATE') || error.message.includes('FLUX')) {
        errorMessage = `Image generation error: ${error.message}`
        errorDetails.service = 'replicate'
      } else if (error.message.includes('OpenAI') || error.message.includes('gpt')) {
        errorMessage = `AI service error: ${error.message}`
        errorDetails.service = 'openai'
      } else if (error.message.includes('Supabase')) {
        errorMessage = `Database error: ${error.message}`
        errorDetails.service = 'supabase'
      } else {
        // Generic error - show the actual message
        errorMessage = error.message || 'An unexpected error occurred'
      }
    }
    
    console.error('[API /info] Returning error response:', { errorMessage, errorDetails })
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? errorDetails : undefined
      },
      { status: 500 }
    )
  }
}

/**
 * GET /api/info
 * 
 * Retrieves previously generated infographics
 */
export async function GET(req: NextRequest) {
  try {
    const searchParams = new URL(req.url)
    const type = searchParams.searchParams.get('type')
    const limit = parseInt(searchParams.searchParams.get('limit') || '20')

    const supabase = await createClient()

    let query = supabase
      .from('infographics')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (type) {
      query = query.eq('type', type)
    }

    const { data, error } = await query

    if (error) {
      console.error('[API /info] GET error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ infographics: data })
  } catch (error) {
    console.error('[API /info] GET error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch infographics' },
      { status: 500 }
    )
  }
}

import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  buildSystemPromptForPlatform,
  PERSONAS,
  X_MAX_LENGTH,
  LINKEDIN_MAX_LENGTH,
  type PersonaId,
  type Platform,
} from '@/lib/social-content'

function parsePosts(content: string): string[] {
  const rawPosts = content
    .split(/\n+/)
    .map((s) => s.replace(/^\s*\d+\/\d+\s*[.:]\s*/i, '').trim())
    .filter(Boolean)
  return rawPosts.length > 0 ? rawPosts : [content || '(No content generated)']
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OPENAI_API_KEY is not configured' },
        { status: 500 }
      )
    }

    const body = await request.json().catch(() => ({}))
    const context = typeof body.context === 'string' ? body.context.trim() : ''
    const personaId = typeof body.personaId === 'string' ? body.personaId : null
    const platforms = Array.isArray(body.platforms) ? body.platforms : ['x']

    if (!context) {
      return NextResponse.json(
        { error: 'Prompt (context) is required' },
        { status: 400 }
      )
    }

    // Filter personas based on selection
    const personasToGenerate = personaId
      ? PERSONAS.filter((p) => p.id === personaId)
      : PERSONAS

    if (personasToGenerate.length === 0) {
      return NextResponse.json(
        { error: 'Invalid persona ID' },
        { status: 400 }
      )
    }

    // Generate response from selected persona(s) and platform(s) in parallel
    const responses = await Promise.all(
      personasToGenerate.flatMap((persona) =>
        platforms.map(async (platform: Platform): Promise<{ 
          personaId: PersonaId
          personaName: string
          platform: Platform
          posts: string[] 
        }> => {
          const maxLength = platform === 'linkedin' ? LINKEDIN_MAX_LENGTH : X_MAX_LENGTH
          const platformName = platform === 'linkedin' ? 'LinkedIn' : 'X'
          const userMessage = `User prompt or topic:\n\n${context}\n\nRespond with your ${platformName} post(s) in your persona voice. Keep each ${platform === 'linkedin' ? 'post' : 'tweet'} under ${maxLength} characters.`

          const systemPrompt = buildSystemPromptForPlatform(persona.id, platform)
          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
              ],
              max_tokens: platform === 'linkedin' ? 2048 : 1024,
              temperature: 0.7,
            }),
          })

          if (!res.ok) {
            const err = await res.text()
            console.error(`[social-content] OpenAI error for ${persona.id}/${platform}:`, res.status, err)
            return {
              personaId: persona.id,
              personaName: persona.name,
              platform,
              posts: [`[Failed to generate: ${res.statusText}]`],
            }
          }

          const data = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>
          }
          const content = data.choices?.[0]?.message?.content?.trim() ?? ''
          return {
            personaId: persona.id,
            personaName: persona.name,
            platform,
            posts: parsePosts(content),
          }
        })
      )
    )

    return NextResponse.json({ responses })
  } catch (error) {
    console.error('[social-content] Error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    )
  }
}

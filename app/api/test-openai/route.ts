import { NextRequest, NextResponse } from 'next/server'

/**
 * Test OpenAI/AI SDK initialization
 */
export async function GET(req: NextRequest) {
  try {
    console.log('[TEST-OPENAI] Starting OpenAI test...')
    
    // Try to import AI SDK
    const { generateText } = await import('ai')
    const { openai } = await import('@ai-sdk/openai')
    
    console.log('[TEST-OPENAI] Imported AI SDK and OpenAI provider')
    
    return NextResponse.json({
      success: true,
      message: 'OpenAI/AI SDK import test passed',
      hasKey: !!process.env.OPENAI_API_KEY,
    })
  } catch (error) {
    console.error('[TEST-OPENAI] Error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 })
  }
}

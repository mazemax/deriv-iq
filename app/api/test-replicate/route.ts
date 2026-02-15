import { NextRequest, NextResponse } from 'next/server'

/**
 * Test Replicate client initialization
 */
export async function GET(req: NextRequest) {
  try {
    console.log('[TEST-REPLICATE] Starting Replicate test...')
    
    // Try to import Replicate
    const { generateInfographic } = await import('@/lib/replicate')
    
    console.log('[TEST-REPLICATE] Imported generateInfographic')
    
    return NextResponse.json({
      success: true,
      message: 'Replicate import test passed',
      hasToken: !!process.env.REPLICATE_API_TOKEN,
    })
  } catch (error) {
    console.error('[TEST-REPLICATE] Error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 })
  }
}

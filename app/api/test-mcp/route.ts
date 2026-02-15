import { NextRequest, NextResponse } from 'next/server'

/**
 * Test MCP client initialization
 */
export async function GET(req: NextRequest) {
  try {
    console.log('[TEST-MCP] Starting MCP test...')
    
    // Try to import and initialize MCP
    const { getAlphaVantageMCPTools } = await import('@/lib/mcp/alpha-vantage')
    
    console.log('[TEST-MCP] Imported getAlphaVantageMCPTools')
    
    const { tools, close } = await getAlphaVantageMCPTools()
    
    console.log('[TEST-MCP] MCP connected successfully, tool count:', Object.keys(tools).length)
    
    await close()
    
    return NextResponse.json({
      success: true,
      message: 'MCP connection test passed',
      toolCount: Object.keys(tools).length,
      tools: Object.keys(tools),
    })
  } catch (error) {
    console.error('[TEST-MCP] Error:', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    }, { status: 500 })
  }
}

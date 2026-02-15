import { createMCPClient } from '@ai-sdk/mcp'

/**
 * Alpha Vantage MCP Client - HTTP Transport
 * 
 * Connects to the remote Alpha Vantage MCP server via HTTP (not SSE).
 * URL: https://mcp.alphavantage.co/mcp?apikey=YOUR_API_KEY
 * 
 * The API key is included in the URL as a query parameter.
 * 
 * Per Alpha Vantage MCP documentation, this server uses HTTP transport.
 */
export async function getAlphaVantageMCPTools() {
  const mcpUrl = process.env.ALPHA_VANTAGE_MCP_URL!
  
  console.log('[MCP] Entry: getAlphaVantageMCPTools', { 
    hasMcpUrl: !!mcpUrl,
    mcpUrlPrefix: mcpUrl ? mcpUrl.substring(0, 40) : 'null'
  })
  
  if (!mcpUrl) {
    console.error('[MCP] ❌ ALPHA_VANTAGE_MCP_URL environment variable is not set')
    throw new Error('ALPHA_VANTAGE_MCP_URL environment variable is not set')
  }

  console.log('[MCP] Connecting to AlphaVantage MCP server:', mcpUrl.split('?')[0])

  try {
    const client = await createMCPClient({
      transport: {
        type: 'http',
        url: mcpUrl,
      },
    })
    console.log('[MCP] Client created successfully')

    const tools = await client.tools()
    console.log('[MCP] Connected. Available tools:', Object.keys(tools))

    return { tools, close: () => client.close() }
  } catch (error) {
    console.error('[MCP] ❌ Failed to connect to Alpha Vantage MCP')
    console.error('[MCP] Error type:', error instanceof Error ? error.constructor.name : typeof error)
    console.error('[MCP] Error message:', error instanceof Error ? error.message : String(error))
    console.error('[MCP] Error details:', error)
    
    // Provide a more specific error message
    const errorMessage = error instanceof Error ? error.message : String(error)
    throw new Error(`Alpha Vantage MCP connection failed: ${errorMessage}`)
  }
}

/**
 * Alpha Vantage MCP Client - Stdio Transport (Development)
 * 
 * Connects to a local Alpha Vantage MCP server via stdio.
 * Requires the MCP server to be installed locally.
 * 
 * Usage:
 * 1. Clone: git clone https://github.com/berlinbra/alpha-vantage-mcp.git
 * 2. Install: cd alpha-vantage-mcp && uv install -e .
 * 3. Set ALPHA_VANTAGE_MCP_PATH=/path/to/alpha-vantage-mcp
 */
export async function getAlphaVantageMCPToolsLocal() {
  const client = await createMCPClient({
    transport: {
      type: 'stdio',
      command: 'uv',
      args: [
        '--directory',
        process.env.ALPHA_VANTAGE_MCP_PATH!,
        'run',
        'alpha-vantage-mcp',
      ],
      env: {
        ALPHA_VANTAGE_API_KEY: process.env.ALPHA_VANTAGE_API_KEY!,
      },
    },
  })

  const tools = await client.tools()

  return { tools, close: () => client.close() }
}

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
  
  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'alpha-vantage.ts:14',message:'getAlphaVantageMCPTools entry',data:{hasMcpUrl:!!mcpUrl,mcpUrlPrefix:mcpUrl?mcpUrl.substring(0,40):'null'},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  
  if (!mcpUrl) {
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'alpha-vantage.ts:20',message:'MCP URL missing',data:{},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    throw new Error('ALPHA_VANTAGE_MCP_URL environment variable is not set')
  }

  console.log('[MCP] Connecting to AlphaVantage MCP server:', mcpUrl.split('?')[0])

  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'alpha-vantage.ts:28',message:'Before createMCPClient',data:{},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  const client = await createMCPClient({
    transport: {
      type: 'http',
      url: mcpUrl,
    },
  })
  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'alpha-vantage.ts:38',message:'MCP client created',data:{},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'alpha-vantage.ts:43',message:'Before client.tools()',data:{},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  const tools = await client.tools()
  console.log('[MCP] Connected. Available tools:', Object.keys(tools))
  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'alpha-vantage.ts:49',message:'Tools retrieved',data:{toolNames:Object.keys(tools)},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  return { tools, close: () => client.close() }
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

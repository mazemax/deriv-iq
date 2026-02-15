import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/info-debug
 * 
 * Diagnostic endpoint to check environment variables
 */
export async function GET(req: NextRequest) {
  return NextResponse.json({
    environment: process.env.NODE_ENV,
    checks: {
      ALPHA_VANTAGE_MCP_URL: {
        exists: !!process.env.ALPHA_VANTAGE_MCP_URL,
        prefix: process.env.ALPHA_VANTAGE_MCP_URL?.substring(0, 40) || 'NOT_SET',
      },
      REPLICATE_API_TOKEN: {
        exists: !!process.env.REPLICATE_API_TOKEN,
        prefix: process.env.REPLICATE_API_TOKEN?.substring(0, 10) || 'NOT_SET',
      },
      OPENAI_API_KEY: {
        exists: !!process.env.OPENAI_API_KEY,
        prefix: process.env.OPENAI_API_KEY?.substring(0, 15) || 'NOT_SET',
      },
      SUPABASE_URL: {
        exists: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
        value: process.env.NEXT_PUBLIC_SUPABASE_URL || 'NOT_SET',
      },
      SUPABASE_ANON_KEY: {
        exists: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
        prefix: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20) || 'NOT_SET',
      },
    },
  })
}

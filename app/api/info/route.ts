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

    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:100',message:'POST handler entry',data:{query,type,envCheck:{hasAlphaVantage:!!process.env.ALPHA_VANTAGE_MCP_URL,hasReplicate:!!process.env.REPLICATE_API_TOKEN,hasOpenAI:!!process.env.OPENAI_API_KEY}},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    // ─── Step 1: Input Guardrail ───
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:110',message:'Before guardrail validation',data:{},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
    // #endregion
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
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:122',message:'Guardrail passed',data:{blocked:inputValidation.blocked},timestamp:Date.now(),hypothesisId:'A'})}).catch(()=>{});
    // #endregion

    // ─── Step 2: Connect to Alpha Vantage MCP Server ───
    console.log('[API /info] Connecting to Alpha Vantage MCP (HTTP)...')
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:130',message:'Before MCP connection',data:{},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
    // #endregion
    const { tools: avTools, close: closeMCP } =
      await getAlphaVantageMCPTools()
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:135',message:'MCP connected successfully',data:{toolCount:Object.keys(avTools).length},timestamp:Date.now(),hypothesisId:'B'})}).catch(()=>{});
    // #endregion

    try {
      // ─── Step 3: Fetch & Interpret Data via LLM + MCP Tools ───
      console.log('[API /info] Fetching market data via MCP...')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:140',message:'Before generateText for data analysis',data:{},timestamp:Date.now(),hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      const { text: dataAnalysis } = await generateText({
        model: openai('gpt-4o'),
        system: DATA_INTERPRETER_PROMPT,
        prompt: `User query: "${query}"\nInfographic type: ${type}\n\nUse the available tools to fetch relevant market data, then provide your structured analysis.`,
        tools: {
          ...avTools,
        },
        maxSteps: 5, // Allow multiple tool calls for complex queries
      })

      console.log('[API /info] Data analysis complete')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:155',message:'Data analysis complete',data:{analysisLength:dataAnalysis.length},timestamp:Date.now(),hypothesisId:'C'})}).catch(()=>{});
      // #endregion

      // ─── Step 4: Guardrail Post-check on Data Analysis ───
      const outputValidation = await guardrail.validateOutput(dataAnalysis)
      const safeAnalysis = outputValidation.safe
        ? dataAnalysis
        : outputValidation.sanitised

      console.log('[API /info] Output validated')

      // ─── Step 5: Generate Image Prompt ───
      console.log('[API /info] Generating image prompt...')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:165',message:'Before image prompt generation',data:{},timestamp:Date.now(),hypothesisId:'C'})}).catch(()=>{});
      // #endregion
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

      console.log('[API /info] Image prompt generated:', imagePrompt.substring(0, 200) + '...')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:181',message:'Image prompt generated',data:{promptLength:imagePrompt.length},timestamp:Date.now(),hypothesisId:'C'})}).catch(()=>{});
      // #endregion

      // ─── Step 6: Generate Infographic via Replicate FLUX ───
      console.log('[API /info] Generating infographic via FLUX...')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:185',message:'Before FLUX generation',data:{},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
      // #endregion
      const { imageUrl } = await generateInfographic({
        prompt: imagePrompt,
        type,
      })

      console.log('[API /info] Infographic generated:', imageUrl)
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:194',message:'FLUX generation complete',data:{imageUrl:imageUrl.substring(0,100)},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
      // #endregion

      // ─── Step 7: Store in Supabase ───
      const supabase = await createClient()

      // Try to upload image to Supabase Storage
      console.log('[API /info] Attempting to upload to Supabase Storage...')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:200',message:'Before Supabase storage operations',data:{},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
      // #endregion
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

      console.log('[API /info] Final image URL:', finalImageUrl)

      // Save metadata to infographics table
      console.log('[API /info] Saving metadata to database...')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:245',message:'Before database insert',data:{finalImageUrl:finalImageUrl.substring(0,100)},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
      // #endregion
      const { error: dbError } = await supabase.from('infographics').insert({
        type,
        prompt: imagePrompt,
        image_url: finalImageUrl,
        source_data: { query, analysis: safeAnalysis },
      })

      if (dbError) {
        console.error('[API /info] Database insert error:', dbError)
        // #region agent log
        fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:256',message:'Database insert error',data:{error:dbError.message,code:dbError.code},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
        // #endregion
      } else {
        // #region agent log
        fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:261',message:'Database insert successful',data:{},timestamp:Date.now(),hypothesisId:'E'})}).catch(()=>{});
        // #endregion
      }

      // ─── Step 8: Cleanup & Respond ───
      await closeMCP()

      console.log('[API /info] Request complete')
      // #region agent log
      fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:269',message:'Request completed successfully',data:{},timestamp:Date.now(),hypothesisId:'ALL'})}).catch(()=>{});
      // #endregion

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
    console.error('[API /info] Error:', error)
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'route.ts:278',message:'Top-level error caught',data:{errorMessage:error instanceof Error?error.message:String(error),errorStack:error instanceof Error?error.stack:undefined},timestamp:Date.now(),hypothesisId:'ALL'})}).catch(()=>{});
    // #endregion
    return NextResponse.json(
      { error: 'Failed to generate infographic. Please try again.' },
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

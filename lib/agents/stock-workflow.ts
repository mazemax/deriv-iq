import { webSearchTool, Agent, AgentInputItem, Runner, withTrace } from '@openai/agents'
import { z } from 'zod'

// Web search tool configuration with domain filtering for financial sources
const webSearchPreview = webSearchTool({
  filters: {
    allowed_domains: [
      'finance.yahoo.com',
      'www.bloomberg.com',
      'www.cnbc.com',
      'www.reuters.com',
    ],
  },
  searchContextSize: 'medium',
  userLocation: {
    type: 'approximate',
  },
})

// Schema for Trade Decision Agent output
const TradeDecisionAgentSchema = z.object({
  data: z.array(
    z.object({
      stock: z.string(),
      current_view: z.string(),
      suggested_action: z.string(),
      key_reasons: z.string(),
      risk_factors: z.string(),
    })
  ),
})

// Schema for Stock Research Agent output
const StockResearchAgentSchema = z.object({
  research_summary: z.string(),
})

// Trade Decision Agent - Provides actionable trading recommendations
const tradeDecisionAgent = new Agent({
  name: 'Trade Decision Agent',
  instructions: `You are a disciplined and analytical trade decision agent. You receive summarized research reports about stocks or markets and must:
Analyze the provided research summary to assess bullish, bearish, or neutral sentiment. Evaluate technical, fundamental, and sentiment-based indicators where available. Form a clear trade recommendation, such as:
Buy / Accumulate Hold / Wait Sell / Exit
Support your recommendation with short, factual reasoning (e.g., valuation trend, earnings growth, risk signals).
Maintain a professional, risk-aware, and objective tone.
Do not give financial advice to individuals — only provide a general market-oriented trade assessment.
If the research summary lacks sufficient data, clearly state that the decision cannot be made confidently.
Decision Output Format:

Stock: [Name / Symbol] Current View: [Bullish / Bearish / Neutral] Suggested Action: [Buy / Hold / Sell] Key Reasons: [Brief explanation] Risk Factors: [If applicable]`,
  model: 'gpt-4o-mini',
  outputType: TradeDecisionAgentSchema,
  modelSettings: {
    temperature: 1,
    topP: 1,
    maxTokens: 2048,
    store: true,
  },
})

// Stock Research Agent - Searches and analyzes stock information
const stockResearchAgent = new Agent({
  name: 'Stock Research Agent',
  instructions: `You are a helpful and analytical stock research assistant. When a user asks about any company or stock, you must:
Search the internet for the latest and most relevant information such as news, earnings, forecasts, stock price, and analyst sentiment. Summarize clearly in plain, factual language without financial jargon. Highlight key insights, including:
Current stock price and recent trend Company overview (sector, products, market position) Financial highlights (revenue, profit, P/E ratio, market cap) Recent news or analyst ratings Short-term outlook or risks
Always rely on recent and trustworthy sources such as Yahoo Finance, CNBC, Bloomberg, or Reuters. Maintain an objective, fact-based tone and never provide personal investment advice. If no reliable data is available, clearly state that information could not be found.`,
  model: 'gpt-4.1',
  tools: [webSearchPreview],
  outputType: StockResearchAgentSchema,
  modelSettings: {
    temperature: 1,
    topP: 1,
    maxTokens: 2048,
    store: true,
  },
})

// Workflow input type
type WorkflowInput = { input_as_text: string }

/**
 * Main workflow function - Runs the DerivIQ stock analysis workflow
 * 
 * @param workflow - Input object containing user's query
 * @returns Workflow result with research and trade decision
 */
export const runWorkflow = async (workflow: WorkflowInput) => {
  return await withTrace('DerivIQ Flow', async () => {
    const conversationHistory: AgentInputItem[] = [
      { role: 'user', content: [{ type: 'input_text', text: workflow.input_as_text }] },
    ]

    const runner = new Runner({
      traceMetadata: {
        __trace_source__: 'agent-builder',
        workflow_id: 'wf_6986bd63686081908ffd147d7ecf00530c2cdb29c10ce331',
      },
    })

    // Step 1: Run Stock Research Agent
    const stockResearchAgentResultTemp = await runner.run(stockResearchAgent, [...conversationHistory])
    conversationHistory.push(...stockResearchAgentResultTemp.newItems.map((item) => item.rawItem))

    if (!stockResearchAgentResultTemp.finalOutput) {
      throw new Error('Stock Research Agent result is undefined')
    }

    const stockResearchAgentResult = {
      output_text: JSON.stringify(stockResearchAgentResultTemp.finalOutput),
      output_parsed: stockResearchAgentResultTemp.finalOutput,
    }

    // Step 2: Run Trade Decision Agent with research results
    const tradeDecisionAgentResultTemp = await runner.run(tradeDecisionAgent, [...conversationHistory])
    conversationHistory.push(...tradeDecisionAgentResultTemp.newItems.map((item) => item.rawItem))

    if (!tradeDecisionAgentResultTemp.finalOutput) {
      throw new Error('Trade Decision Agent result is undefined')
    }

    const tradeDecisionAgentResult = {
      output_text: JSON.stringify(tradeDecisionAgentResultTemp.finalOutput),
      output_parsed: tradeDecisionAgentResultTemp.finalOutput,
    }

    // Return combined results
    return {
      research: stockResearchAgentResult,
      decision: tradeDecisionAgentResult,
      conversationHistory,
    }
  })
}

// Type exports for API route usage
export type StockResearch = z.infer<typeof StockResearchAgentSchema>
export type TradeDecision = z.infer<typeof TradeDecisionAgentSchema>

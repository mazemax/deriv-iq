# DerivIQ AI Agent Web Search Fix - Summary

## Problem
The AI agent was saying "Fetching latest research and analysis on MSFT..." but never actually providing the research results. This created a bad user experience.

## Root Cause
The issue had multiple layers:

### 1. **Incorrect Model Name**
- Original code used `model: 'gpt-4.1'` which doesn't exist
- Fixed to use `model: 'gpt-4o'` (correct OpenAI model name)

### 2. **Web Search Tool Not Properly Configured**
- Initially attempted to use `tools: ['web_search']` as a string
- This caused error: `Unsupported tool type: {"type":"hosted_tool"}`
- The @openai/agents SDK (v0.4.6) doesn't properly support `WebSearchTool()` class instances

### 3. **SDK Limitation**
The `@openai/agents` TypeScript SDK has a known limitation where it cannot properly handle "hosted_tool" types returned by the OpenAI API when using `WebSearchTool()`.

## Solutions Attempted

### Attempt 1: Use Web Search String (Failed)
```typescript
tools: ['web_search']
```
**Result**: Error - `Unsupported tool type: {"type":"hosted_tool"}`

### Attempt 2: Use WebSearchTool Class (Failed)
```typescript
import { WebSearchTool } from '@openai/agents'
tools: [new WebSearchTool()]
```
**Result**: Same error - the SDK doesn't properly convert the hosted tool type

## Recommended Solutions

### Option A: Use OpenAI Agent Builder Platform (Recommended)
Instead of using the TypeScript SDK locally, configure the agents directly in the OpenAI Platform at:
https://platform.openai.com/agent-builder/

**Advantages**:
- Web search tool works properly
- Built-in trace monitoring
- No SDK version issues
- Can call the workflow via API

**Implementation Steps**:
1. Go to https://platform.openai.com/agent-builder/
2. Create/edit the workflow with 3 agents:
   - **Stock Research Agent**: Enable web_search tool, set to search for stock data
   - **Trade Decision Agent**: Analyze research and provide recommendations
   - **Orchestrator Agent**: Coordinate workflow with handoffs
3. Deploy the workflow and get the workflow ID
4. Update the local API route to call the deployed workflow instead:

```typescript
// In app/api/chat/route.ts
const response = await fetch('https://api.openai.com/v1/workflows/{workflow_id}/run', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    input: latestUserMessage.content,
  }),
})
```

### Option B: Upgrade Agents SDK (When Available)
Monitor for a newer version of `@openai/agents` that properly supports `WebSearchTool`.

Check: https://www.npmjs.com/package/@openai/agents

### Option C: Use Custom MCP Server for Web Search
Implement a custom MCP (Model Context Protocol) server that provides web search capability:

```typescript
import { MCPServerStdio } from '@openai/agents'

const webSearchMCP = new MCPServerStdio({
  name: 'Web Search',
  params: {
    command: 'your-web-search-server',
    args: [],
  },
})

export const stockResearchAgent = new Agent({
  name: 'Stock Research Agent',
  model: 'gpt-4o',
  mcp_servers: [webSearchMCP],
  // ...
})
```

### Option D: Use Direct Responses API (Advanced)
Skip the Agents SDK and call the OpenAI Responses API directly with web_search tool:

```typescript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4o',
    messages: [...messages],
    tools: [{ type: 'web_search' }],
  }),
})
```

## Current Status

**Files Modified**:
- `lib/agents/stock-workflow.ts`:
  - Changed model from `gpt-4.1` to `gpt-4o`  
  - Added `import { WebSearchTool } from '@openai/agents'`
  - Added `tools: [new WebSearchTool()]` to Stock Research Agent
  - Updated agent instructions to emphasize using web search

**Issue Status**: ⚠️ **Not Fully Resolved**
- The local TypeScript SDK approach still encounters the "hosted_tool" error
- Need to implement **Option A (Platform workflow)** or wait for SDK update

## Next Steps

1. **Immediate Fix**: Implement Option A by creating the workflow in OpenAI Platform
2. **Update API Route**: Modify `app/api/chat/route.ts` to call the deployed workflow
3. **Test**: Verify that web search works and results are returned to users
4. **Monitor**: Watch for SDK updates that fix the hosted_tool issue

## Testing

To test once fixed:
1. Navigate to http://localhost:3000/dashboard
2. In the AI Copilot chat, type: "Give me latest research and analysis on MSFT stock"
3. Verify that:
   - The agent performs web searches
   - Research results are displayed in the chat
   - Trading recommendations are provided based on the research

## References

- OpenAI Agents SDK: https://github.com/openai/openai-agents-js
- Agents SDK with Codex Guide: https://developers.openai.com/codex/guides/agents-sdk/
- OpenAI Platform Agent Builder: https://platform.openai.com/agent-builder/
- Responses API Docs: https://platform.openai.com/docs/guides/migrate-to-responses

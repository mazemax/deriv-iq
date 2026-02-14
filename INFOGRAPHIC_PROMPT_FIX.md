# Infographic Generation Prompt Fix

## Problem Identified

The infographics being generated were not relevant to the market data because the FLUX image generation prompts were too generic and didn't include:

1. **Specific data from the market analysis** (numbers, percentages, symbols, timeframes)
2. **Clear infographic structure guidance** for FLUX to understand it needs to create a data visualization
3. **Type-specific templates** that tell FLUX what elements to include for each infographic type

## Root Cause

The original `IMAGE_PROMPT_GENERATOR` system prompt in `app/api/info/route.ts` was only 5-6 lines and didn't provide enough detail:

```typescript
// OLD - Too generic
const IMAGE_PROMPT_GENERATOR = `Create a detailed image generation prompt
for a trading infographic.

Style Requirements:
- Clean, professional, dark theme with teal/cyan accents (Deriv brand)
- Must be EXPLANATORY, NOT a price prediction
- Include data labels, clean typography, modern design
...
Output ONLY the image generation prompt, nothing else.`
```

This resulted in GPT-4 generating prompts that produced generic illustrations rather than data-rich infographics.

## Solution Implemented

### 1. Enhanced IMAGE_PROMPT_GENERATOR System Prompt

Created a comprehensive system prompt (~120 lines) that includes:

#### Type-Specific Templates
Detailed layouts for each infographic type:

- **MARKET-MOVE**: Large percentage display, context box, line/candlestick chart, OHLCV data panels
- **WEEKLY-SUMMARY**: Top 5 movers with mini charts, percentage changes, date range
- **RISK-ANALYSIS**: Heat map visualization, position boxes, risk scores, exposure metrics
- **PATTERN-SPOTLIGHT**: Annotated chart with pattern lines, support/resistance levels
- **BEHAVIOURAL-INSIGHT**: Pie charts, bar graphs, time-of-day heatmap, win rate stats

#### Design Requirements
- Exact color specifications (#0f0f0f background, #00A79D teal accents)
- Typography and layout guidelines (grid-based, clear hierarchy)
- Data visualization best practices (charts, graphs, bars, gradients)
- Branding requirements (Deriv logo, Alpha Vantage attribution)

#### Content Rules
- Must use EXACT numbers from the analysis
- Past tense only (no predictions)
- No arrows suggesting future direction
- No "BUY/SELL" labels
- Data-driven visual storytelling focus

### 2. Improved Prompt Generation Input

Enhanced the prompt that asks GPT-4 to generate the FLUX prompt:

```typescript
// NEW - More detailed input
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
```

### 3. Enhanced Logging & Debugging

Added better logging to track the prompt generation:

```typescript
console.log('[API /info] Image prompt generated:', imagePrompt.substring(0, 200) + '...')

// Return debug info in response
return NextResponse.json({
  imageUrl: finalImageUrl,
  analysis: safeAnalysis,
  prompt: imagePrompt,
  type,
  debug: {
    fullPrompt: imagePrompt,
    promptLength: imagePrompt.length,
  }
})
```

### 4. Frontend Debug Display

Added a collapsible section in the UI to view the generated FLUX prompt:

```tsx
{result.prompt && (
  <details className="mt-4">
    <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
      Show FLUX Prompt (Debug)
    </summary>
    <pre className="mt-2 p-3 bg-muted rounded-lg text-xs overflow-x-auto whitespace-pre-wrap">
      {result.prompt}
    </pre>
  </details>
)}
```

## Expected Outcome

With these changes, the FLUX prompts should now:

1. **Include specific data**: "EUR/USD moved +0.4% following NFP release at 8:30 AM EST"
2. **Specify visual elements**: "Large candlestick chart showing 30-minute intraday movement"
3. **Define layout**: "Grid layout with title header, central chart, data panels on right"
4. **Use exact design specs**: "Dark background #0f0f0f, teal accent #00A79D on percentage change"

## How to Test

1. Generate a new infographic with query: "Show me EUR/USD movement this week"
2. Check the result and expand "Show FLUX Prompt (Debug)"
3. Verify the prompt includes:
   - Specific numbers from market data
   - Chart/graph descriptions
   - Layout specifications
   - Color codes
   - Data labels and positioning

## Files Modified

1. `app/api/info/route.ts` - Enhanced IMAGE_PROMPT_GENERATOR and prompt input
2. `app/info/page.tsx` - Added debug display for generated prompts

## Next Steps (if needed)

If infographics still don't match expectations:

1. **Review the data analysis step**: Check if `DATA_INTERPRETER_PROMPT` is fetching the right data via Alpha Vantage MCP
2. **Test FLUX directly**: Send a handcrafted prompt to FLUX to verify it can generate proper infographics
3. **Consider FLUX 1.1 Pro**: The Dev model might have limitations; Pro might handle complex layouts better
4. **Add example prompts**: Include few-shot examples in IMAGE_PROMPT_GENERATOR showing good prompts
5. **Post-process validation**: Add a check to verify the generated prompt includes key elements

## References

- PRD Section 5.4: Replicate FLUX Service specification
- PRD Section 3: Infographic Types with examples
- PRD Section 8.3: Image Prompt Guardrails

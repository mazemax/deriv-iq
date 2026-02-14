# Testing Guide for Infographic Prompt Fix

## Quick Test

1. **Start the development server**
   ```bash
   npm run dev
   ```

2. **Navigate to `/info` page**
   - Go to http://localhost:3000/info

3. **Test with a market query**
   - Select "📊 Market Move" type
   - Enter query: "EUR/USD movement this week"
   - Click "Generate"

4. **Verify the result**
   - Wait for generation (~20-30 seconds)
   - Check if the generated infographic includes:
     - Actual data (prices, percentages)
     - Charts or graphs
     - Professional layout with dark theme
     - Teal/cyan accents
   
5. **Check the debug output**
   - Expand "Show FLUX Prompt (Debug)" section
   - Review the generated prompt
   - Verify it contains:
     - Specific numbers from market data
     - Layout descriptions (e.g., "Large candlestick chart...")
     - Color specifications (#0f0f0f, #00A79D)
     - Type-specific elements (for market-move: OHLCV data panels)

## Test Cases

### Test Case 1: Market Move
**Query**: "What happened to EUR/USD today?"
**Expected**: 
- Title: "EUR/USD Market Move" or similar
- Large percentage display
- Candlestick or line chart
- OHLCV data panels
- Timeline indicator

### Test Case 2: Weekly Summary
**Query**: "Top movers this week"
**Expected**:
- Title: "Weekly Market Summary"
- List of 5+ assets with mini charts
- Percentage changes for each
- Date range header

### Test Case 3: Pattern Spotlight
**Query**: "Show me technical patterns on GBP/USD"
**Expected**:
- Pattern name in title
- Annotated chart with pattern lines
- Support/resistance levels
- Pattern explanation

## Debugging Checklist

If infographics are still not relevant:

### 1. Check Data Analysis Step
Look at server logs for `[API /info] Data analysis complete`
- Is the data fetched from Alpha Vantage?
- Does it include actual market data?

### 2. Check Generated Prompt
In the UI, expand "Show FLUX Prompt (Debug)"
- Does it mention specific symbols (EUR/USD, etc.)?
- Does it include numbers (percentages, prices)?
- Does it describe charts/graphs?
- Does it specify layout details?

### 3. Check FLUX Output
Look at the generated image
- Is it an infographic or a generic illustration?
- Does it have data labels?
- Does it use the Deriv color scheme?

## Console Logs to Monitor

```
[API /info] POST request: { query: '...', type: 'market-move' }
[API /info] Connecting to Alpha Vantage MCP (HTTP)...
[API /info] Fetching market data via MCP...
[API /info] Data analysis complete
[API /info] Output validated
[API /info] Generating image prompt...
[API /info] Image prompt generated: A professional dark-themed...
[API /info] Generating infographic via FLUX...
[Replicate] Generating infographic: { type: 'market-move', aspectRatio: '16:9' }
[Replicate] Generation complete: https://...
[API /info] Infographic generated: https://...
[API /info] Request complete
```

## Common Issues

### Issue: Generic illustrations instead of infographics
**Solution**: Check the generated FLUX prompt - it should be very detailed (200+ characters) and include specific data points.

### Issue: No data in the infographic
**Solution**: Verify Alpha Vantage MCP is returning data. Check the data analysis output in logs.

### Issue: Wrong colors or style
**Solution**: Check if the prompt includes color specifications (#0f0f0f, #00A79D).

### Issue: Prediction-related content blocked
**Solution**: This is expected. The guardrails are working. Try queries about past movements instead.

## Success Criteria

✅ Infographic includes specific market data (symbols, prices, percentages)
✅ Infographic has proper data visualization (charts, graphs)
✅ Dark theme with teal accents matches Deriv brand
✅ Layout matches the selected type (market-move, weekly-summary, etc.)
✅ No prediction arrows or "BUY/SELL" labels
✅ Attribution "Source: Alpha Vantage" visible
✅ Professional, shareable quality

## Advanced Testing

### Test Different Types
1. Market Move: "EUR/USD after NFP release"
2. Risk Analysis: "Show risk analysis for major forex pairs"
3. Weekly Summary: "Summary of this week's market moves"
4. Pattern Spotlight: "Technical patterns on GBP/USD"
5. Behavioural Insight: "Trading patterns analysis"

### Test Edge Cases
1. Invalid symbol: "XYZ123 movement"
2. Prediction query: "Where will BTC go tomorrow?"
3. Empty query: ""
4. Very long query: "..." (500+ chars)

## Next Steps

If tests pass:
- Remove or comment out debug logging in production
- Consider removing the debug prompt display in the UI

If tests fail:
- Review the INFOGRAPHIC_PROMPT_FIX.md document
- Check the "Next Steps (if needed)" section
- Consider adding few-shot examples to the IMAGE_PROMPT_GENERATOR

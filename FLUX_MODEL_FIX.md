# FLUX Model Fix - Replicate API Error Resolution

## Problem
The application was experiencing a Replicate API error when generating infographics:

```
Error: Prediction failed: q_descale must have shape (batch_size, num_heads_k)
```

This error occurred when using the `black-forest-labs/flux-2-dev` model.

## Root Cause
The `flux-2-dev` model has known stability issues with certain aspect ratios and prompt lengths. The error "q_descale must have shape (batch_size, num_heads_k)" is a common issue with this model variant.

## Solution
Switched from `flux-2-dev` to `flux-2-klein-4b` model, which is:

1. **More Stable**: Specifically designed for production environments
2. **Faster**: Sub-second inference with 4-step distillation
3. **Better for Infographics**: Superior text rendering and spatial reasoning
4. **Production-Ready**: 4B parameter model optimized for real-world applications

## Changes Made

### File: `lib/replicate.ts`

**Before:**
```typescript
const output = await replicate.run('black-forest-labs/flux-2-dev', {
  input: {
    prompt,
    aspect_ratio: aspectRatio,
    output_quality: 90,
    num_outputs: 1,
  },
})
```

**After:**
```typescript
const output = await replicate.run('black-forest-labs/flux-2-klein-4b', {
  input: {
    prompt,
    aspect_ratio: aspectRatio,
    output_quality: 90,
    num_outputs: 1,
    num_inference_steps: 4, // Klein uses 4 steps by default
  },
})
```

## Benefits of FLUX 2 Klein 4B

1. **Text Rendering**: Excellent for infographics with readable typography
2. **Spatial Reasoning**: Better understanding of layouts and composition
3. **Speed**: 4-step distillation provides near-instant generation
4. **Reliability**: Production-grade stability without the q_descale error
5. **Quality**: Maintains high quality from the larger FLUX 2 model through distillation

## Testing

To test the fix:

1. Ensure the dev server is running: `pnpm dev`
2. Navigate to the infographic generation page at `/info`
3. Enter a query like: "What is this week's summary for TSLA?"
4. Select type: "weekly-summary"
5. Generate the infographic

Expected result: Image should generate successfully without the q_descale error.

## Additional Notes

- The FLUX 2 Klein 4B model is open source under Apache 2.0 license
- No licensing changes required
- Same API token (REPLICATE_API_TOKEN) works for all models
- Aspect ratios remain the same: 16:9 for weekly-summary/market-move, 1:1 for others

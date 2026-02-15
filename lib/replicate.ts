import Replicate from 'replicate'

// Initialize Replicate client with API token
const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN!,
})

export type InfographicType =
  | 'market-move'
  | 'risk-analysis'
  | 'weekly-summary'
  | 'pattern-spotlight'
  | 'behavioural-insight'

interface GenerateInfographicOptions {
  prompt: string
  type: InfographicType
}

/**
 * Generates an infographic using Replicate's FLUX 2 klein 4B model
 * (More stable for production than flux-2-dev)
 * 
 * @param options - Generation options including prompt and infographic type
 * @returns The generated image URL
 */
export async function generateInfographic({
  prompt,
  type,
}: GenerateInfographicOptions): Promise<{ imageUrl: string }> {
  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'replicate.ts:27',message:'generateInfographic entry',data:{type,promptLength:prompt.length,hasReplicateToken:!!process.env.REPLICATE_API_TOKEN},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  
  // Select aspect ratio based on infographic type
  const aspectRatio =
    type === 'weekly-summary' || type === 'market-move' ? '16:9' : '1:1'

  console.log('[Replicate] Generating infographic:', { type, aspectRatio })

  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'replicate.ts:38',message:'Before replicate.run',data:{aspectRatio},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  // Use FLUX 2 klein 4B - more stable and faster than flux-2-dev
  // This model is specifically designed for production use
  const output = await replicate.run('black-forest-labs/flux-2-klein-4b', {
    input: {
      prompt,
      aspect_ratio: aspectRatio,
      output_quality: 90,
      num_outputs: 1,
      num_inference_steps: 4, // Klein uses 4 steps by default
    },
  })

  console.log('[Replicate] Generation complete:', output)
  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'replicate.ts:54',message:'Replicate.run complete',data:{outputType:typeof output,isArray:Array.isArray(output)},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
  // #endregion

  // FLUX 2 klein returns a FileOutput object or array
  const fileOutput = Array.isArray(output) ? output[0] : output
  
  // Handle both URL string and FileOutput object
  let imageUrl: string
  if (typeof fileOutput === 'string') {
    imageUrl = fileOutput
  } else if (fileOutput && typeof fileOutput === 'object' && 'url' in fileOutput) {
    imageUrl = typeof fileOutput.url === 'function' ? fileOutput.url().href : fileOutput.url
  } else {
    // #region agent log
    fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'replicate.ts:68',message:'Unexpected FLUX output format',data:{fileOutputType:typeof fileOutput},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    throw new Error('Unexpected output format from FLUX model')
  }

  // #region agent log
  fetch('http://127.0.0.1:7245/ingest/d5afafc8-f4d5-4dba-876b-6051ac2d5be9',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'replicate.ts:75',message:'Image URL extracted',data:{imageUrlPrefix:imageUrl.substring(0,50)},timestamp:Date.now(),hypothesisId:'D'})}).catch(()=>{});
  // #endregion
  return { imageUrl }
}

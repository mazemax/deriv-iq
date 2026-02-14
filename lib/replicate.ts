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
  // Select aspect ratio based on infographic type
  const aspectRatio =
    type === 'weekly-summary' || type === 'market-move' ? '16:9' : '1:1'

  console.log('[Replicate] Generating infographic:', { type, aspectRatio })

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

  // FLUX 2 klein returns a FileOutput object or array
  const fileOutput = Array.isArray(output) ? output[0] : output
  
  // Handle both URL string and FileOutput object
  let imageUrl: string
  if (typeof fileOutput === 'string') {
    imageUrl = fileOutput
  } else if (fileOutput && typeof fileOutput === 'object' && 'url' in fileOutput) {
    imageUrl = typeof fileOutput.url === 'function' ? fileOutput.url().href : fileOutput.url
  } else {
    throw new Error('Unexpected output format from FLUX model')
  }

  return { imageUrl }
}

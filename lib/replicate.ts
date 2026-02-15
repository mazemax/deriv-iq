import Replicate from 'replicate'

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

// Lazy initialization - only create client when needed
let replicateClient: Replicate | null = null

function getReplicateClient(): Replicate {
  if (!replicateClient) {
    if (!process.env.REPLICATE_API_TOKEN) {
      throw new Error('REPLICATE_API_TOKEN environment variable is not set')
    }
    replicateClient = new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    })
  }
  return replicateClient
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
  console.log('[Replicate] Entry: generateInfographic', {
    type,
    promptLength: prompt.length,
    hasReplicateToken: !!process.env.REPLICATE_API_TOKEN,
    tokenPrefix: process.env.REPLICATE_API_TOKEN?.substring(0, 10)
  })
  
  // Select aspect ratio based on infographic type
  const aspectRatio =
    type === 'weekly-summary' || type === 'market-move' ? '16:9' : '1:1'

  console.log('[Replicate] Generating infographic:', { type, aspectRatio })

  try {
    console.log('[Replicate] Calling replicate.run...')
    const replicate = getReplicateClient()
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

    console.log('[Replicate] Generation complete, output type:', typeof output, 'isArray:', Array.isArray(output))

    // FLUX 2 klein returns a FileOutput object or array
    const fileOutput = Array.isArray(output) ? output[0] : output
    
    // Handle both URL string and FileOutput object
    let imageUrl: string
    if (typeof fileOutput === 'string') {
      imageUrl = fileOutput
      console.log('[Replicate] Output is string URL')
    } else if (fileOutput && typeof fileOutput === 'object' && 'url' in fileOutput) {
      imageUrl = typeof fileOutput.url === 'function' ? fileOutput.url().href : fileOutput.url
      console.log('[Replicate] Output is object with URL property')
    } else {
      console.error('[Replicate] ❌ Unexpected output format:', { fileOutputType: typeof fileOutput, fileOutput })
      throw new Error('Unexpected output format from FLUX model')
    }

    console.log('[Replicate] Success, image URL:', imageUrl.substring(0, 50) + '...')
    return { imageUrl }
  } catch (error) {
    console.error('[Replicate] ❌ Failed to generate infographic:', error)
    throw error
  }
}

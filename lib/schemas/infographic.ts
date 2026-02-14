import { z } from 'zod'

// Infographic types
export const InfographicType = z.enum([
  'market-move',
  'risk-analysis',
  'weekly-summary',
  'pattern-spotlight',
  'behavioural-insight',
])

export type InfographicType = z.infer<typeof InfographicType>

// Request schema for creating an infographic
export const InfographicRequestSchema = z.object({
  query: z
    .string()
    .min(5, 'Query must be at least 5 characters')
    .max(500, 'Query must be under 500 characters'),
  type: InfographicType.default('market-move'),
})

export type InfographicRequest = z.infer<typeof InfographicRequestSchema>

// Response schema for infographic generation
export const InfographicResponseSchema = z.object({
  imageUrl: z.string().url(),
  analysis: z.string(),
  prompt: z.string(),
  type: z.string(),
})

export type InfographicResponse = z.infer<typeof InfographicResponseSchema>

// Gallery item schema
export const InfographicItemSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  prompt: z.string().nullable(),
  image_url: z.string().url(),
  source_data: z.record(z.any()).nullable(),
  created_at: z.string(),
})

export type InfographicItem = z.infer<typeof InfographicItemSchema>

// Gallery response schema
export const InfographicGallerySchema = z.object({
  infographics: z.array(InfographicItemSchema),
})

export type InfographicGallery = z.infer<typeof InfographicGallerySchema>

// responses.ts
import { z } from "zod"
import {
  VideoHintsSchema,
  VideoSchema,
  VideoSearchSchema,
} from "@/types/schemas"

export const BasicResponseSchema = z.object({
  success: z.boolean(),
  data: z.string().optional(),
})

/**
 * Construct the daily video response.
 * It contains a single property `data` which holds the video ID.
 * @property {object} data - The data object containing the video ID.
 * @property {string} data.video_id - The unique identifier for the daily video.
 */
export const DailyVideoResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    video_id: z.string(),
    hints: VideoHintsSchema.optional(),
  }),
})

/**
 * Construct the video response.
 * It contains an array of video objects.
 * @property {Array} data - An array of video objects.
 */
export const VideoResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(VideoSchema),
})

/**
 * Construct the search result video response.
 * It contains an array of search result videos.
 * @property {Array} data - An array of search result video objects.
 */
export const SearchResultVideoResponseSchema = z.object({
  success: z.boolean(),
  data: z.array(VideoSearchSchema),
})

export type BasicResponse = z.infer<typeof BasicResponseSchema>
export type DailyVideoResponse = z.infer<typeof DailyVideoResponseSchema>
export type SearchResultVideoResponse = z.infer<
  typeof SearchResultVideoResponseSchema
>

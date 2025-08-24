import { z } from "zod"

/**
 * Schema for video details.
 * Represents a video with its metadata.
 * @property {string} title - The title of the video.
 * @property {string} description - The description of the video.
 * @property {string} video_id - Unique identifier for the video.
 * @property {string} channel_title - The title of the channel that uploaded the video.
 * @property {string} channel_id - Unique identifier for the channel.
 * @property {string} thumbnail_url - URL of the video's thumbnail image.
 * @property {string} published_at - The date and time when the video was published.
 * @property {number} view_count - The number of views the video has received.
 * @property {number} like_count - The number of likes the video has received.
 * @returns {z.ZodObject} - Zod schema for validating video details.
 */
export const VideoSchema = z.object({
  title: z.string(),
  // description: z.string(),
  video_id: z.string(),
  channel_title: z.string(),
  channel_id: z.string(),
  thumbnail_url: z.string().url(),
  published_at: z.string(), // Could be z.coerce.date() if needed
  view_count: z.number(),
  like_count: z.number(),
})

/*
 * Schema for video hints.
 * Represents additional metadata about a video.
 * @property {string} published_year - The year the video was published.
 * @property {number} view_count - The number of views the video has received.
 * @property {number} length - The length of the video in seconds.
 * @property {string} channel_name - The name of the channel that uploaded the video.
 * @returns {z.ZodObject} - Zod schema for validating video hints.
 */
export const VideoHintsSchema = z.object({
  published_year: z.number(),
  view_count: z.number(),
  length: z.number(),
  channel_name: z.string(),
})

/**
 * Schema for video search
 * represents the hints and metadata associated with a video.
 * @property {string} video_id - Unique identifier for the video.
 * @property {string} title - Title of the video.
 * @property {string} channel_title - Title of the channel that uploaded the video.
 */
export const VideoSearchSchema = z.object({
  video_id: z.string(),
  title: z.string(),
  channel_title: z.string(),
})

export type Video = z.infer<typeof VideoSchema>
export type VideoHints = z.infer<typeof VideoHintsSchema>
export type VideoHintsType = keyof z.infer<typeof VideoHintsSchema>
export type VideoSearch = z.infer<typeof VideoSearchSchema>

import type { Segments } from "@/components/player/types"
import type { Stage } from "@/utils/types"

const SEGMENT_DURATIONS = [4, 6, 15, 15, 20] as const

export function buildSegments(durations: readonly number[]): Segments {
  let start = 0
  const segments: Partial<Segments> = {}

  durations.forEach((duration, i) => {
    const end = start + duration
    segments[i as Stage] = { start, end, duration }
    start = end
  })

  return segments as Segments
}

export const MSEC_BEFORE_LOADING = 20 // Time before loading the YouTube player
export const SEGMENTS = buildSegments(SEGMENT_DURATIONS)
export const TOTAL_DURATION = SEGMENT_DURATIONS.reduce(
  (acc, duration) => acc + duration,
  0,
)

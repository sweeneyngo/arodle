import type { Stage } from "@/utils/types"

export interface Segment {
  start: number
  end: number
  duration: number
}

export type Segments = Record<Stage, Segment>

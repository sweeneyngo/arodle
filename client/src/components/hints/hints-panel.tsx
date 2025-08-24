import { useState } from "react"
import HintBlock from "@/components/hints/hint-block"
import { VideoHints, VideoHintsType } from "@/types/schemas"

interface HintsPanelProps {
  hints: VideoHints | null
  currentStage: number
  maxStage: number
  isReady: boolean
}

const renderHint: Record<
  VideoHintsType,
  (value: string | number) => { label: string; value: string | number } | null
> = {
  published_year: (value) => ({
    label: "Published Year",
    value,
  }),
  view_count: (value) =>
    typeof value === "number"
      ? { label: "Views", value: value.toLocaleString() }
      : null,
  length: (value) =>
    typeof value === "number"
      ? {
          label: "Length",
          value: `${Math.floor(value / 60)}:${(value % 60)
            .toString()
            .padStart(2, "0")}`,
        }
      : null,
  channel_name: (value) => ({
    label: "Channel",
    value,
  }),
}

const HintsPanel = ({
  hints,
  currentStage,
  maxStage,
  isReady,
}: HintsPanelProps) => {
  const [error, setError] = useState<string | null>(null)

  if (
    currentStage < 0 ||
    currentStage > maxStage ||
    !hints ||
    !Object.keys(hints).length
  ) {
    return null
  }

  if (!isReady) {
    return (
      <div className="bg-muted/30 text-muted-foreground mt-4 rounded-none border p-4 text-center text-sm">
        Updating hints...
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-muted/30 mt-4 rounded-none border p-4 text-center text-sm text-red-400">
        Failed to load hints.
      </div>
    )
  }

  const hintBlocksData = Object.entries(hints).map(([key, value]) => {
    const hintType = key as VideoHintsType
    const handleHint = renderHint[hintType]
    if (!handleHint) {
      setError(`Missing handler for hint type: ${hintType}`)
    }

    const hint = handleHint(value)
    if (!hint) {
      setError(`Render function for ${hintType} returned null or undefined`)
    }

    return hint
  })

  return (
    <section className="py-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {hintBlocksData.map(
          (hint, index) =>
            hint && (
              <HintBlock
                key={hint.label}
                label={hint.label}
                value={hint.value}
                isRevealed={currentStage >= index + 1} // Reveal based on stage
              />
            ),
        )}
      </div>
    </section>
  )
}

export default HintsPanel

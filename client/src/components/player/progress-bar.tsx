import clsx from "clsx"
import { Segments } from "@/components/player/types"
import { Stage } from "@/utils/types"

function getCumulativeWidth(
  stage: Stage,
  segments: Segments,
  totalDuration: number,
): number {
  return Object.entries(segments)
    .filter(([s]) => Number(s) <= stage)
    .reduce(
      (acc, [, { duration }]) => acc + (duration / totalDuration) * 100,
      0,
    )
}

interface ProgressBarProps {
  segments: Segments
  stage: Stage
  currentTime: number
  totalDuration: number
  playUntil: number
  isReady: boolean
}

function ProgressBar({
  segments,
  stage,
  currentTime,
  totalDuration,
  playUntil,
  isReady,
}: ProgressBarProps) {
  const totalStageDuration = getCumulativeWidth(stage, segments, totalDuration)
  return (
    <div className="relative flex h-5 w-full">
      {Object.values(segments).map(({ start, end, duration }) => {
        const segmentWidthPercent = (duration / totalDuration) * 100
        const isEnabled = end <= playUntil

        return (
          <div
            key={`${start}-${end}`}
            className={clsx(
              "relative overflow-hidden transition-opacity duration-300 ease-in-out",
              "border border-zinc-400 bg-zinc-100",
              "dark:border-zinc-500 dark:bg-zinc-700",
              {
                "opacity-30": !isReady,
                "opacity-40": isReady && !isEnabled,
              },
            )}
            style={{
              width: `${segmentWidthPercent}%`,
            }}
          />
        )
      })}
      {isReady && (
        <div
          className="absolute top-0 left-0 h-full bg-lime-400 transition-all duration-100 dark:bg-lime-400"
          style={{
            width: `${Math.min(
              (currentTime / segments[stage].end) * totalStageDuration,
              totalStageDuration,
            )}%`,
          }}
        />
      )}
    </div>
  )
}

export default ProgressBar

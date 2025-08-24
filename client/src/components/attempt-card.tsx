import { AsteriskIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import type { Option } from "@/components/search/autocomplete"
import { Card, CardContent } from "@/components/ui/card"
import { TERMINAL_CMD } from "@/constants/constants"
import { cn } from "@/lib/utils"

const PRINT_DELAY = 1200 // Before transitioning to fading out
const OFFSET_DELAY = 300 // After fading out, before showing error message

function AttemptCard({
  attempt,
  index,
  isNew,
  onAnimationEnd,
}: {
  attempt: Option
  index: number
  isNew: boolean
  onAnimationEnd?: () => void
}) {
  const lines = [
    {
      id: 1,
      message: "> Initializing audio fingerprint engine ...",
    },
    {
      id: 2,
      message: "> Analyzing user-submitted guess ...",
    },
    {
      id: 3,
      message: "> Parsing waveform signature ...",
    },
    {
      id: 4,
      message: "> Waking Rouon Aro from his month-long slumber ...",
    },
    {
      id: 5,
      message: "> Comparing audio hash against daily target ...",
    },
    {
      id: 6,
      message: "> Computing final confidence score ...",
    },
  ]

  const [phase, setPhase] = useState<"typing" | "fadingOut" | "errorOnly">(
    "typing",
  )

  useEffect(() => {
    const fadeOutDelay = PRINT_DELAY
    const errorOnlyDelay = fadeOutDelay + OFFSET_DELAY

    const fadeOutTimer = setTimeout(() => {
      setPhase("fadingOut")
    }, fadeOutDelay)
    const errorOnlyTimer = setTimeout(() => {
      setPhase("errorOnly")
    }, errorOnlyDelay)

    return () => {
      clearTimeout(fadeOutTimer)
      clearTimeout(errorOnlyTimer)
    }
  }, [])

  useEffect(() => {
    if (phase === "errorOnly") {
      onAnimationEnd?.()
    }
  }, [phase])

  return (
    <Card
      className={cn(
        "border border-zinc-700 bg-zinc-900 px-2 font-mono text-zinc-100 shadow-md",
        isNew && "animate-in fade-in slide-in-from-top-4 duration-500",
      )}
      key={index}
    >
      <CardContent className="relative">
        <div className="flex items-center justify-between font-sans">
          <div className="text-sm">
            <span className="pointer-events-none rounded border border-zinc-700 bg-zinc-900 px-3.5 py-1 text-xs text-zinc-400">
              /v1/
              <span className="font-bold text-zinc-200">
                attempt/
                {index + 1}
              </span>
            </span>
          </div>
          <span className="text-xs text-zinc-500">
            →{new Date().toLocaleTimeString()}
          </span>
        </div>

        <div className="relative space-y-1 py-3 text-xs text-zinc-400">
          {(phase === "typing" || phase === "fadingOut") &&
            lines.map((line, idx) => (
              <p
                key={line.id}
                className={cn(
                  "slide-in-from-top-2 transition-opacity duration-500",
                  phase === "fadingOut" && "opacity-0",
                  phase === "typing" && `animate-pulse delay-[${idx * 150}ms]`,
                )}
              >
                {line.message}
              </p>
            ))}

          {phase !== "typing" && (
            <p className="animate-in fade-in slide-in-from-top-4 pt-2 text-red-400 transition-opacity duration-700">
              &gt; <strong>{attempt.label}</strong> —{" "}
              <strong>{attempt.channel_name}</strong> <br />
              &gt; <strong>Rejected.</strong> {4 - index} attempt
              {4 - index !== 1 && "s"} remaining.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default function AttemptsList({
  failedAttempts,
  onAnimationEnd,
}: {
  failedAttempts: Option[]
  onAnimationEnd?: () => void
}) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Hack: Whenever failedAttempts changes, reset scroll to top
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0
    }
  }, [failedAttempts])

  return (
    <div>
      <div className="flex animate-pulse items-center justify-center duration-300">
        <AsteriskIcon size={24} />
      </div>
      <p className="text-muted-foreground pt-8 pb-2 text-center font-mono text-xs">
        {TERMINAL_CMD}
      </p>
      <div className="relative bg-gradient-to-r from-zinc-600 via-zinc-300 to-zinc-600 p-0.25">
        <div className="bg-background px-2 py-2">
          <div
            ref={containerRef}
            className="scrollbar bg-background h-64 overflow-y-auto"
          >
            <div className="flex flex-col-reverse gap-3">
              {failedAttempts.map((attempt, index) => (
                <AttemptCard
                  key={attempt.label}
                  attempt={attempt}
                  index={index}
                  isNew={index === failedAttempts.length - 1}
                  onAnimationEnd={onAnimationEnd}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

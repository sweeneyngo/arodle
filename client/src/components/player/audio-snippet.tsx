import { Pause, Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import {
  SEGMENTS,
  MSEC_BEFORE_LOADING,
  TOTAL_DURATION,
} from "@/components/player/constants"
import ProgressBar from "@/components/player/progress-bar"
import { Button } from "@/components/ui/button"
import { createYouTubePlayer, loadYouTubeAPI } from "@/lib/youtube"
import { formatTimeMsec } from "@/utils/date"
import { onYouTubePlayerError } from "@/utils/errors"
import type { Stage } from "@/utils/types"

interface AudioSnippetProps {
  videoId: string
  stage: Stage
  isReady: boolean
  handleReady: (ready: boolean) => void
}

function AudioSnippet({
  videoId,
  stage,
  isReady,
  handleReady,
}: AudioSnippetProps) {
  const playerRef = useRef<YT.Player>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const playUntil = SEGMENTS[stage].end

  useEffect(() => {
    const createPlayer = () => {
      playerRef.current = createYouTubePlayer(
        "yt-hidden-player",
        videoId,
        {
          height: "0",
          width: "0",
        },
        () => handleReady(true),
        onYouTubePlayerError,
      )
    }

    const timeout = setTimeout(
      () => loadYouTubeAPI(createPlayer),
      MSEC_BEFORE_LOADING,
    )

    return () => {
      playerRef.current?.destroy()
      clearTimeout(timeout)
    }
  }, [videoId])

  useEffect(() => {
    const player = playerRef.current
    if (!player) return // Ensure player is initialized
    let interval: ReturnType<typeof setInterval> | undefined

    if (isPlaying) {
      interval = setInterval(() => {
        const time = player.getCurrentTime()
        const timeNum = Number(time.toFixed(2))
        setCurrentTime(Math.min(timeNum, playUntil))
        if (time >= playUntil) {
          player.pauseVideo()
          setIsPlaying(false)
          clearInterval(interval)
        }
      }, 100)
    }

    return () => clearInterval(interval)
  }, [isPlaying])

  const togglePlay = () => {
    const player = playerRef.current
    if (!player) return // Ensure player is initialized

    if (isPlaying) {
      player.pauseVideo()
      setIsPlaying(false)
    } else {
      player.seekTo(0, true)
      player.playVideo()
      setIsPlaying(true)
    }
  }

  return (
    <div className="pt-2">
      <div className="flex items-center justify-end">
        {isReady ? (
          <span className="text-muted-foreground text-sm">
            Stage {stage + 1} → {playUntil}s
          </span>
        ) : (
          <span className="text-muted-foreground text-sm">
            Processing data... please wait! 💬
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <Button
          disabled={!isReady}
          onClick={togglePlay}
          size="icon"
          variant="ghost_minimal"
        >
          {isPlaying ? (
            <Pause className="h-2 w-2" />
          ) : (
            <Play className="h-2 w-2" />
          )}
        </Button>

        <ProgressBar
          segments={SEGMENTS}
          stage={stage}
          currentTime={currentTime}
          totalDuration={TOTAL_DURATION}
          playUntil={playUntil}
          isReady={isReady}
        />
      </div>
      <div className="flex items-center justify-end">
        {isReady && (
          <span className="text-muted-foreground text-xs">
            {formatTimeMsec(currentTime)} /{formatTimeMsec(playUntil)}
          </span>
        )}
      </div>

      {/* Hidden YouTube Player */}
      <div id="yt-hidden-player" className="hidden" aria-hidden="true" />
    </div>
  )
}

export default AudioSnippet

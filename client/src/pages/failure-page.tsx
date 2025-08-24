import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { createYouTubePlayer, loadYouTubeAPI } from "@/lib/youtube"
import { DailyVideoResponseSchema } from "@/types/responses"
import { apiRequest } from "@/utils/api"
import { formatTime, getSecondsUntilNextUTCMidnight } from "@/utils/date"
import { isAbortedError } from "@/utils/errors"

function FailurePage() {
  const navigate = useNavigate()

  const [timeLeft, setTimeLeft] = useState(() =>
    getSecondsUntilNextUTCMidnight(),
  )
  const [videoId, setVideoId] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const playerRef = useRef<YT.Player>(null)

  useEffect(() => {
    const controller = new AbortController()
    const fetchVideoId = async () => {
      try {
        const response = await apiRequest({
          endpoint: "api/videos/daily",
          method: "GET",
          schema: DailyVideoResponseSchema,
          config: { signal: controller.signal },
        })
        setVideoId(response.data.video_id)
      } catch (error) {
        if (isAbortedError(error)) return
        setVideoId(null)
      }
    }
    fetchVideoId()
    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  useEffect(() => {
    if (!videoId) return

    const createPlayer = () => {
      playerRef.current = createYouTubePlayer("yt-player", videoId)
    }

    loadYouTubeAPI(createPlayer)
    return () => {
      playerRef.current?.destroy()
    }
  }, [videoId])

  const handlePlayAgain = () => {
    navigate("/")
  }

  return (
    <div className="grid-auto-rows grid-justify-center mx-auto grid min-h-dvh w-full max-w-3xl grid-cols-1 border-x pt-12.75">
      <section className="px-8 py-8">
        <Card className="mx-auto bg-white shadow-lg dark:bg-zinc-900">
          <div className="px-6 py-3 text-center">
            <h1 className="mb-4 text-2xl font-bold">I suppose, not... 💔</h1>
            <p className="text-lg">Unfortunately, you ran out of attempts.</p>
            {videoId && (
              <div className="mt-6 flex justify-center">
                <div id="yt-player" className="aspect-video w-full max-w-2xl" />
              </div>
            )}
            <p className="mt-4 text-gray-400">
              Would you like to try again? The next puzzle will be available
              next midnight in UTC. <br /> If you think this was a mistake, feel
              free to send me feedback!
            </p>

            <Button
              onClick={handlePlayAgain}
              className="mt-6 cursor-pointer"
              disabled={timeLeft > 0}
            >
              {timeLeft > 0
                ? `Next puzzle in ${formatTime(timeLeft)}`
                : "Play Again"}
            </Button>
          </div>
        </Card>
      </section>
    </div>
  )
}

export default FailurePage

import { ClipboardCopy } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { createYouTubePlayer, loadYouTubeAPI } from "@/lib/youtube"
import { DailyVideoResponseSchema } from "@/types/responses"
import { apiRequest } from "@/utils/api"
import { formatTime, getSecondsUntilNextUTCMidnight } from "@/utils/date"
import { isAbortedError } from "@/utils/errors"

function SuccessPage() {
  const navigate = useNavigate()
  const [copied, setCopied] = useState(false)
  const [timeLeft, setTimeLeft] = useState(() =>
    getSecondsUntilNextUTCMidnight(),
  )
  const [videoId, setVideoId] = useState<string | null>(null)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const playerRef = useRef<YT.Player>(null)

  const shareUrl = window.location.origin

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

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePlayAgain = () => {
    navigate("/")
  }

  return (
    <div className="grid-auto-rows grid-justify-center mx-auto grid min-h-dvh w-full max-w-3xl grid-cols-1 border-x pt-12.75">
      <section className="px-8 py-8">
        <Card className="mx-auto bg-white shadow-lg dark:bg-zinc-900">
          <div className="px-6 py-3 text-center">
            <h1 className="mb-4 text-2xl font-bold">🎉 Correct!</h1>
            <p className="text-lg">You got today's video right!</p>
            {videoId && (
              <div className="mt-6 flex justify-center">
                <div id="yt-player" className="aspect-video w-full max-w-2xl" />
              </div>
            )}
            <p className="mt-4 text-gray-400">
              Share your success with friends and challenge them to play!
            </p>

            <div className="mt-4 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center gap-2 rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-zinc-800"
              >
                <ClipboardCopy className="h-4 w-4" />
                <span>{copied ? "Copied!" : shareUrl}</span>
              </button>
            </div>

            <p className="mt-4 text-gray-400">
              Want more? The next puzzle will be available next midnight in UTC.{" "}
              <br /> Feel free to send me feedback and/or donate!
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

export default SuccessPage

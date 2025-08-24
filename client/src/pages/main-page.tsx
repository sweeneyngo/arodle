import { ChevronDown, ChevronUp } from "lucide-react"
import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"
import AttemptsList from "@/components/attempt-card"
import BlockQuote from "@/components/common/block-quote"
import { HoverLink } from "@/components/common/link"
import DataPrivacyModal from "@/components/common/modals/data-privacy-modal"
import HintsPanel from "@/components/hints/hints-panel"
import AudioSnippet from "@/components/player/audio-snippet"
import type { Option } from "@/components/search/autocomplete"
import SearchDropdown from "@/components/search/search-dropdown"
import { Button } from "@/components/ui/button"
import useExitAnimation from "@/hooks/use-exit-animation"
import { cn } from "@/lib/utils"
import { DailyVideoResponseSchema } from "@/types/responses"
import type { VideoHints } from "@/types/schemas"
import { apiRequest } from "@/utils/api"
import { isAbortedError } from "@/utils/errors"
import type { Stage } from "@/utils/types"

const MAX_STAGES = 4

function HeaderBlock({
  showHeader,
  headerName,
  isReady,
}: {
  showHeader: boolean
  headerName: string
  isReady: boolean
}) {
  const { isRendered, shouldRender, onExitAnimationEnd } =
    useExitAnimation(showHeader)

  if (!shouldRender) return null

  return (
    <div
      className={cn("px-8 py-8", {
        // When showing: animate in with fade and zoom
        "animate-in fade-in slide-in-from-top-2 duration-300": isRendered,
        // When hiding: animate out with slide out top-left
        "animate-out fade-out slide-out-to-top-10 duration-300": !isRendered,
      })}
      onAnimationEnd={onExitAnimationEnd}
    >
      <h1 className="pointer-events-none text-4xl font-extrabold tracking-tight lg:text-5xl">
        {headerName}
      </h1>
      <p
        className={cn(
          "mt-4 lg:text-lg",
          isReady ? "cursor-default" : "cursor-progress",
        )}
      >
        Few attempts will be granted. Only songs sung by{" "}
        <HoverLink
          href="https://vocadb.net/Ar/21545"
          currentText="Rouon Aro"
          newText="狼音アロ"
        />{" "}
        are presented. <br /> Hints are available — for a price. Built with
        love.
      </p>
      <BlockQuote>
        A new puzzle is released daily at midnight (UTC). <br /> We refuse to
        collect <DataPrivacyModal /> without your consent.
        <br /> If you'd like to see your statistics + progress, please create an
        account.
      </BlockQuote>
    </div>
  )
}

function MainPage({ headerName }: { headerName: string }) {
  const navigate = useNavigate()
  const [dailyVideoId, setDailyVideoId] = useState("")
  const [hints, setHints] = useState<VideoHints | null>(null)
  const [failedAttempts, setFailedAttempts] = useState<Option[]>([])
  const [query, setSearchQuery] = useState<Option>()
  const [stage, setStage] = useState<Stage>(0)
  const [isReady, setIsReady] = useState(false)
  const [showHeader, setShowHeader] = useState(true)
  const [isFixedHeader, setIsFixedHeader] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const fetchDailyVideo = async () => {
      try {
        const result = await apiRequest({
          endpoint: "api/videos/daily",
          method: "GET",
          schema: DailyVideoResponseSchema,
          config: {
            signal: controller.signal,
          },
        })
        setDailyVideoId(result.data.video_id)
        if (result.data.hints) {
          setHints(result.data.hints)
        }
      } catch (error) {
        if (isAbortedError(error)) return
        toast.error("Failed to load daily video. Please try again later.")
        console.error("Failed to fetch daily video:", error)
        return
      }
    }
    fetchDailyVideo()
    return () => {
      controller.abort()
    }
  }, [])

  useEffect(() => {
    if (query && !isFixedHeader) setShowHeader(false)
  }, [query])

  const handleConfirm = async () => {
    if (!query) return
    try {
      if (query.value === dailyVideoId) {
        toast.success("You've completed the daily puzzle!", {
          description: `Video ID: ${query.value}`,
        })
        setTimeout(() => {
          navigate("/success")
        }, 1000)
      } else {
        setIsReady(false) // Hack: Expect to resolve this once attempt card animation is done.
        setFailedAttempts((prev) => [...prev, query])
        setSearchQuery(undefined)
        setStage((prevStage) => {
          if (prevStage === MAX_STAGES) {
            navigate("/failure")
            return prevStage
          }
          return (prevStage + 1) as Stage
        })
      }
    } catch {
      toast.error("Failed to validate your guess. Please try again.")
      setSearchQuery(undefined)
    }
  }

  const handleSkip = () => {
    setSearchQuery(undefined)
    setStage((prevStage) => {
      if (prevStage === MAX_STAGES) {
        navigate("/failure")
        return prevStage // Do not increment if already at the last stage
      }
      return (prevStage + 1) as Stage
    })
  }

  return (
    <div
      className={cn(
        "animate-in fade-in slide-in-from-top-8 grid-auto-rows grid-justify-center mx-auto grid w-full max-w-3xl grid-cols-1 pt-12.75 duration-500",
        !isReady && "cursor-progress",
      )}
    >
      <section className="pt-5 pb-10">
        <HeaderBlock
          showHeader={showHeader}
          headerName={headerName}
          isReady={isReady}
        />
        <div className="text-muted-foreground mb-2 flex items-center justify-center px-8 font-mono text-sm">
          <span className="mr-2 cursor-default">
            {showHeader ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
          <button
            type="button"
            onClick={() => {
              setShowHeader((prev) => !prev)
              setIsFixedHeader(true) // Never automatically expand header
            }}
            className="cursor-pointer font-mono transition hover:underline hover:opacity-80"
          >
            {showHeader ? "collapse? ૮ ･ ﻌ･ა" : "expand? ૮˶･ ﻌ･ა"}
          </button>
        </div>
        <div className="my-4 flex w-full flex-col border-y px-8 py-4">
          {dailyVideoId && (
            <>
              <AudioSnippet
                videoId={dailyVideoId}
                stage={stage}
                isReady={isReady}
                handleReady={(ready) => setIsReady(ready)}
              />

              <HintsPanel
                hints={hints}
                currentStage={stage}
                maxStage={MAX_STAGES}
                isReady={isReady}
              />
            </>
          )}
        </div>
        <div className="px-8">
          <div className="mt-2 flex flex-col items-center">
            <SearchDropdown
              value={query}
              handleValue={(newValue) => setSearchQuery(newValue)}
              isDisabled={!isReady}
            />
            <div className="flex gap-4">
              <Button
                disabled={!query}
                onClick={handleConfirm}
                className="mt-6 w-32 cursor-pointer"
              >
                Confirm
              </Button>
              <Button
                variant="outline"
                onClick={handleSkip}
                className="mt-6 w-32 cursor-pointer"
              >
                Skip stage
              </Button>
            </div>
          </div>
          <div className="relative mt-10">
            <AttemptsList
              failedAttempts={failedAttempts}
              onAnimationEnd={() => setIsReady(true)}
            />
            <div
              className="pointer-events-none absolute right-0 bottom-0 left-0 h-48"
              style={{
                background:
                  "linear-gradient(to top, rgba(26, 26, 26, 0.9), transparent)",
              }}
            />
          </div>
        </div>
      </section>
    </div>
  )
}

export default MainPage

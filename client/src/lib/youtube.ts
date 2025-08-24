const API_URL = "https://www.youtube.com/iframe_api"

type OnReadyCallback = () => void
type YouTubeWindow = Window & {
  onYouTubeIframeAPIReady?: () => void
}

let scriptLoaded = false
let onReadyQueue: OnReadyCallback[] = []

const setYouTubeWindow = (next: OnReadyCallback) => {
  /* This function sets the `onYouTubeIframeAPIReady` property on the
   * `window` object to ensure that the YouTube IFrame API is ready
   * before executing any callbacks.
   */
  const wn = window as YouTubeWindow
  if (typeof window !== "undefined" && !wn.onYouTubeIframeAPIReady) {
    wn.onYouTubeIframeAPIReady = next
  }
}

/* This function loads the YouTube IFrame API script and executes the
 * provided callback when the API is ready.
 * It ensures that the script is loaded only once and queues callbacks
 * if the script is not yet loaded.
 */
export const loadYouTubeAPI = (onReady: OnReadyCallback) => {
  // Prevents loading the script on the server side
  if (typeof window === "undefined") return

  // Set generic type for window
  if (window.YT && window.YT.Player) {
    onReady()
    return
  }

  onReadyQueue.push(onReady)

  if (!scriptLoaded) {
    scriptLoaded = true // Only load the script once

    const tag = document.createElement("script")
    tag.src = API_URL
    document.body.appendChild(tag)

    setYouTubeWindow(() => {
      onReadyQueue.forEach((cb) => cb())
      onReadyQueue = []
    })
  }
}

export function createYouTubePlayer(
  elementId: string,
  videoId: string,
  props?: Partial<Omit<YT.PlayerOptions, "videoId" | "events">>,
  onReady?: (event: YT.PlayerEvent) => void,
  onError?: (event: YT.OnErrorEvent) => void,
): YT.Player {
  return new window.YT.Player(elementId, {
    videoId,
    playerVars: {
      controls: 2,
      modestbranding: 1,
      rel: 0,
      disablekb: 1,
    },
    events: {
      onReady,
      onError,
    },
    ...props,
  })
}

import { isAxiosError } from "axios"

/**
 * Custom error for when useTheme is called outside of ThemeProvider.
 * @extends Error
 */
export class ThemeContextError extends Error {
  constructor() {
    super("useTheme must be used within a ThemeProvider")
    this.name = "ThemeContextError"
  }
}

/**
 * Custom error for when a root DOM element is not found.
 * @extends Error
 */
export class MissingRootElementError extends Error {
  constructor(id: string) {
    super(`Root DOM element with id '${id}' not found.`)
    this.name = "MissingRootElementError"
  }
}

interface YouTubePlayerErrorEvent {
  data: 2 | 5 | 100 | 101 | 150
}

export function isAbortedError(error: unknown): boolean {
  return (
    (isAxiosError(error) && error.code === "ERR_CANCELED") ||
    (typeof error === "string" && error === "canceled")
  )
}

export function handleError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error))
}

export function onYouTubePlayerError(event: YouTubePlayerErrorEvent) {
  const errorCode = event.data
  let errorMessage = "An unknown error occurred."

  switch (errorCode) {
    case 2:
      errorMessage = "The request contains an invalid parameter value."
      break
    case 5:
      errorMessage =
        "The requested content cannot be played in an HTML5 player."
      break
    case 100:
      errorMessage = "The video requested was not found."
      break
    case 101:
      errorMessage =
        "The owner of the requested video does not allow it to be played in embedded players."
      break
    case 150:
      errorMessage =
        "The video is not allowed to be played in embedded players."
      break
  }

  console.error(`YouTube Player Error: ${errorMessage}`)
}

/**
 * Pads a number with leading zeros.
 * @param n - The number to pad.
 * @returns The padded number as a string.
 */
function pad(n: number): string {
  return n.toString().padStart(2, "0")
}

/**
 * Formats a date string (YYYY-MM-DD(TZ)) into a readable format like "Jun 1, 2025".
 * Treated as UTC midnight.
 * @param dateString - A date string in YYYY-MM-DD format.
 * @returns Formatted date string.
 */
export function formatDate(dateString: string): string {
  const date = transformDayToUTCDatetime(dateString)
  return date.toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

/**
 * Formats a number of seconds into HH:MM:SS format.
 * @param seconds - The number of seconds.
 * @returns The formatted time string.
 */
export function formatTime(seconds: number): string {
  const hrs = Math.floor(seconds / 3600)
  const mins = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
}

/**
 * Formats a time (in fractional seconds) into MM:SS:MMM format.
 * @param time - Time in seconds (can include decimals).
 * @returns The formatted string.
 */
export function formatTimeMsec(time: number): string {
  const minutes = Math.floor(time / 60)
  const seconds = Math.floor(time % 60)
  const milliseconds = Math.floor((time % 1) * 1000)

  const padded = (n: number, len: number = 2) => n.toString().padStart(len, "0")
  return `${padded(minutes)}:${padded(seconds)}:${padded(milliseconds, 3)}`
}

/**
 * Gets the number of seconds remaining until the next UTC midnight.
 * @returns Seconds until next UTC midnight.
 */
export function getSecondsUntilNextUTCMidnight(): number {
  const now = new Date()
  const nextMidnightUTC = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0,
      0,
    ),
  )
  return Math.floor((nextMidnightUTC.getTime() - now.getTime()) / 1000)
}

/**
 * Converts a YYYY-MM-DD(TZ) string to a UTC Date object at midnight.
 * @param dateString - The date string in YYYY-MM-DD format.
 * @returns A Date object representing midnight UTC.
 * @throws If the input string is invalid.
 */
export function transformDayToUTCDatetime(dateString: string): Date {
  if (Number.isNaN(Date.parse(dateString))) {
    throw new TypeError(`Invalid date string: ${dateString}`)
  }

  const isPlainDate = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
  const utcDatetime = isPlainDate
    ? new Date(`${dateString}T00:00:00Z`)
    : new Date(dateString)

  utcDatetime.setUTCHours(0, 0, 0, 0)
  return utcDatetime
}

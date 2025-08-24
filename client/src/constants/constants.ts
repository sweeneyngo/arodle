export const APP_NAME = "arodle"
export const MAIN_PAGE_HEADER_NAMES = [
  "The challenge begins now — proceed with caution.",
  "Only the worthy hear — guess carefully.",
  "Secrets in every note — can you find them?",
  "A melody for the keen — use hints wisely.",
  "The chosen tune awaits you — hints diminish your glory.",
  "The challenge commences — stay sharp.",
  "Echoes of the chosen — guard your guesses.",
  "For those who dare, the melody reveals itself.",
  "Whispers of truth come at a price.",
  "The path will narrow — guess with precision.",
  "Panic clouds one's clarity — choose wisely.",
  "The chosen song beckons — resist the weak call.",
  "Only the vigilant prevail — stay steadfast.",
  "Every note carries weight — honor the silence.",
  "The fates favor the patient — guess with care.",
  "Shadows veil the answer — pierce the unknown.",
  "The melody tests your resolve — sharpen your mind.",
  "Victory is earned, not given — guard your guesses.",
  "A laced secret can shatter your streak.",
  "Steel your senses — the game is unforgiving.",
  "The brave walk alone — let hints be your last refuge.",
  "A single slip taints the glory earned.",
  "Grace under pressure reveals the chosen.",
]

export const TERMINAL_CMD = "> sh -e analyzer.sh 2>&1 | tee activity.log"

export function getRandomHeader() {
  const index = Math.floor(Math.random() * MAIN_PAGE_HEADER_NAMES.length)
  return MAIN_PAGE_HEADER_NAMES[index]
}

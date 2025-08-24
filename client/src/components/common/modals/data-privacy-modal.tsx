import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const ANIMATION_DURATION = 300 // Duration of the animation in milliseconds
const HACK_PREMATURE_OFFSET = 20 // Hack: In case the animation end event doesn't fire, we unmount prematurely

function DataPrivacyModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true)
    }
  }, [isOpen])

  // When closing, wait for animation end before unmounting
  useEffect(() => {
    if (!isOpen && isVisible && modalRef.current) {
      const node = modalRef.current

      let timeoutId: ReturnType<typeof setTimeout>

      const handleAnimationEnd = () => {
        setIsVisible(false)
        node.removeEventListener("animationend", handleAnimationEnd)
        clearTimeout(timeoutId)
      }

      node.addEventListener("animationend", handleAnimationEnd)

      // Hack: Fallback timeout in case animationend doesn't fire
      timeoutId = setTimeout(() => {
        setIsVisible(false)
        node.removeEventListener("animationend", handleAnimationEnd)
      }, ANIMATION_DURATION - HACK_PREMATURE_OFFSET)

      return () => {
        node.removeEventListener("animationend", handleAnimationEnd)
        clearTimeout(timeoutId)
      }
    }
  }, [isOpen, isVisible])

  return (
    <span className="pr-0.5 pl-1 not-italic">
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="cursor-pointer font-bold hover:text-zinc-600 dark:hover:text-lime-400"
      >
        any of your data (✱)
      </button>

      {isVisible && (
        <div
          ref={modalRef}
          className={cn(
            "fixed inset-0 z-50 flex items-center justify-center",
            isOpen
              ? "animate-in fade-in slide-in-from-bottom-2 duration-300"
              : "animate-out fade-out slide-out-to-bottom-2 pointer-events-none duration-300",
          )}
          style={{ backgroundColor: "rgba(0, 0, 0, 0.75)" }}
        >
          <div className="bg-background max-w-md rounded-lg p-6">
            <h2 className="mb-4 text-xl font-semibold">
              No Shadows, No Strings
            </h2>
            <p className="mb-4">
              We believe in your right to privacy and anonymity on the Internet,
              and we'll <strong>never</strong> breach that trust.
            </p>
            <p className="mb-4">
              If you choose to interact with our application anonymously, we
              will <strong>never collect</strong>:
            </p>
            <ul className="text-md mb-4 list-inside list-disc">
              <li>Your session data</li>
              <li>User-submitted data</li>
              <li>Any cookies outside of third-party (e.g. Youtube)</li>
              <li>Any personally identifiable information (PII)</li>
            </ul>
            <p className="text-md mb-6">
              <strong>✱ However,</strong> you won't see your progress, streaks,
              or submit any feedback after your session ends.
            </p>
            <p className="text-md mb-6">
              We'll continue to grow our application and be a better experience
              for you and other users.
            </p>
            <Button
              onClick={() => setIsOpen(false)}
              className="mt-2 cursor-pointer rounded px-4 py-2"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </span>
  )
}

export default DataPrivacyModal

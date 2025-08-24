import { useCallback, useEffect, useState } from "react"

function useExitAnimation(visible: boolean, duration: number = 300) {
  const [shouldRender, setShouldRender] = useState(visible)
  const [isRendered, setIsRendered] = useState(visible)

  useEffect(() => {
    if (visible) {
      setShouldRender(true)
      setIsRendered(true)
    }
    else {
      setIsRendered(false)
      const timeout = setTimeout(() => setShouldRender(false), duration)
      return () => clearTimeout(timeout)
    }
  }, [visible, duration])

  // Optional: handle animationend event to unmount immediately after animation
  const onExitAnimationEnd = useCallback(() => {
    if (!isRendered) {
      setShouldRender(false)
    }
  }, [isRendered])

  return { shouldRender, isRendered, onExitAnimationEnd }
}

export default useExitAnimation

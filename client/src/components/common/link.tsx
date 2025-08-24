import { useState } from "react"

interface HoverLinkProps {
  href: string
  currentText: string
  newText: string
}

function HoverLink({ href, currentText, newText }: HoverLinkProps) {
  const [hovered, setHovered] = useState(false)

  const handleMouseEnter = () => {
    setTimeout(() => {
      setHovered(true)
    }, 50)
  }

  const handleMouseLeave = () => {
    setTimeout(() => {
      setHovered(false)
    }, 50)
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="inline-block w-[8.5ch] text-center font-medium underline underline-offset-4 transition-opacity duration-50 ease-in-out"
    >
      {hovered ? newText : currentText}
    </a>
  )
}

export { HoverLink }

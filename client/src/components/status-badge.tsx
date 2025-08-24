import React from "react"
import { useStatus, Status } from "@/contexts/StatusContext"
import { cn } from "@/lib/utils"

const StatusBadge: React.FC = () => {
  const { status } = useStatus()

  if (status === Status.LOADING) {
    return (
      <span className="pointer-events-none hidden rounded-full border px-3.5 py-1 text-xs font-bold sm:flex dark:border-zinc-700 dark:bg-zinc-900">
        <div className="inline-flex items-center justify-center gap-2">
          <div className="relative flex">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zinc-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-zinc-500" />
          </div>
          <p className="text-muted-foreground">Loading status..</p>
        </div>
      </span>
    )
  }

  return (
    <span
      className={cn(
        "pointer-events-none hidden rounded-full border px-3.5 py-1 text-xs font-bold sm:flex dark:border-zinc-700 dark:bg-zinc-900",
        status === Status.SUCCESS ? "dark:text-zinc-400" : "text-red-400",
      )}
    >
      <div className="inline-flex items-center justify-center gap-2">
        <div className="relative flex">
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
              status === Status.SUCCESS ? "bg-lime-400" : "bg-red-400",
            )}
          />
          <span
            className={cn(
              "relative inline-flex h-2 w-2 rounded-full",
              status === Status.SUCCESS ? "bg-lime-500" : "bg-red-500",
            )}
          />
        </div>
        <p>
          {status === Status.SUCCESS
            ? "All systems operational"
            : "System failure"}
        </p>
      </div>
    </span>
  )
}

export default StatusBadge

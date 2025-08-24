import StatusBadge from "@/components/status-badge"
import { APP_NAME } from "@/constants/constants"

function NavigationBar() {
  return (
    <nav className="dark:bg-background bg-background fixed inset-x-0 top-0 z-10 border-b border-dotted border-black/50 dark:border-white/40">
      <div className="container mx-auto max-w-3xl py-2">
        <div className="flex items-center justify-between space-x-4">
          <div className="flex items-center space-x-4">
            <a href="/" className="text-2xl font-bold tracking-tighter">
              {APP_NAME}
            </a>
            <span className="pointer-events-none hidden rounded-full border px-3.5 py-1 text-xs font-bold sm:flex dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
              v0.1-beta
            </span>
            <StatusBadge />
          </div>
        </div>
      </div>
    </nav>
  )
}

export default NavigationBar

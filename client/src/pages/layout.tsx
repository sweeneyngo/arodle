import { Outlet } from "react-router-dom"
import NavigationBar from "@/components/navbar/navigation-bar"
import { Toaster } from "@/components/ui/sonner"
import { showCheaterWarning } from "@/utils/console"

showCheaterWarning("info")
function Footer() {
  return (
    <div className="flex flex-col items-center border-y border-dotted border-black/80 dark:border-white/50">
      <div className="w-full max-w-3xl border-x">
        <footer className="text-muted-foreground my-4 w-full text-center font-mono text-sm">
          Built by{" "}
          <a
            href="https://ifuxyl.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-80"
          >
            ifu
          </a>
          . Source code is available on{" "}
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:opacity-80"
          >
            GitHub
          </a>
          .
        </footer>
      </div>
    </div>
  )
}

const Layout = () => {
  return (
    <div className="flex min-h-screen flex-col">
      <NavigationBar />
      <main className="mx-auto w-full max-w-3xl flex-1 border-x">
        <Outlet />
      </main>
      <Toaster />
      <Footer />
    </div>
  )
}

export default Layout

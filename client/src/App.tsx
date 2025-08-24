import { BrowserRouter, Route, Routes } from "react-router-dom"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { getRandomHeader } from "@/constants/constants"
import { StatusProvider } from "@/contexts/StatusContext"
import BrowsePage from "@/pages/browse-page"
import FailurePage from "@/pages/failure-page"
import Layout from "@/pages/layout"
import MainPage from "@/pages/main-page"
import NotFoundPage from "@/pages/not-found-page"
import SuccessPage from "@/pages/success-page"
import "./App.css"

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <StatusProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route
                path="/"
                element={<MainPage headerName={getRandomHeader()} />}
              />
              <Route path="/db" element={<BrowsePage />} />
              <Route path="/failure" element={<FailurePage />} />
              <Route path="/success" element={<SuccessPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </StatusProvider>
    </ThemeProvider>
  )
}

export default App

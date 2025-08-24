import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import App from "./App.tsx"
import { MissingRootElementError } from "./utils/errors.ts"
import "./index.css"

const root = document.getElementById("root")
if (!root) throw new MissingRootElementError("root")

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

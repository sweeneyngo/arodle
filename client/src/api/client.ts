import type { AxiosError } from "axios"
import axios from "axios"
import { handleError } from "@/utils/errors"

const apiClient = axios.create({
  baseURL: "https://api.example.com",
  timeout: 10000, // in milliseconds
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken")
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error: unknown) => {
    return Promise.reject(handleError(error))
  },
)

apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      console.error("Unauthorized! Redirecting to login...")
      return Promise.reject(new Error("Unauthorized! Please log in again."))
    }
    return Promise.reject(error)
  },
)

export default apiClient

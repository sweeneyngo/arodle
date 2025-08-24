import React, { createContext, useState, useEffect, useMemo, use } from "react"
import { BasicResponseSchema } from "@/types/responses"
import { apiRequest } from "@/utils/api"
import { isAbortedError } from "@/utils/errors"

export enum Status {
  LOADING = "loading",
  SUCCESS = "success",
  FAILURE = "failure",
}

interface StatusContextType {
  status: Status
}

const StatusContext = createContext<StatusContextType | undefined>(undefined)

export const StatusProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [status, setStatus] = useState<Status>(Status.LOADING)

  useEffect(() => {
    setStatus(Status.LOADING)
    const controller = new AbortController()
    const fetchData = async () => {
      try {
        const response = await apiRequest({
          endpoint: "api/health",
          method: "GET",
          schema: BasicResponseSchema,
          config: {
            signal: controller.signal, // Use THIS controller's signal
          },
        })
        if (response.success) {
          setStatus(Status.SUCCESS)
        } else {
          setStatus(Status.FAILURE)
        }
      } catch (error) {
        if (isAbortedError(error)) return
        setStatus(Status.FAILURE)
      }
    }

    fetchData()
    return () => {
      controller.abort()
    }
  }, [])

  const contextValue = useMemo(() => ({ status }), [status])

  return (
    <StatusContext.Provider value={contextValue}>
      {children}
    </StatusContext.Provider>
  )
}

export const useStatus = () => {
  const context = use(StatusContext)
  if (context === undefined) {
    throw new Error("useStatus must be used within a StatusProvider")
  }
  return context
}

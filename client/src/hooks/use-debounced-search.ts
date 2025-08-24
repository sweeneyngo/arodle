import { useState, useEffect } from "react"
import type { Option } from "@/components/search/autocomplete"
import { SearchResultVideoResponseSchema } from "@/types/responses"
import { apiRequest } from "@/utils/api"
import { isAbortedError } from "@/utils/errors"

const DEBOUNCED_DELAY_MSEC = 500

function useDebouncedSearch(searchTerm: string) {
  const [options, setOptions] = useState<Option[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (searchTerm.trim().length < 3) {
      setOptions([])
      return
    }

    const controller = new AbortController()
    const timeout = setTimeout(async () => {
      setLoading(true)
      try {
        const response = await apiRequest({
          endpoint: `api/videos/search?keyword=${encodeURIComponent(searchTerm)}`,
          method: "GET",
          schema: SearchResultVideoResponseSchema,
          config: { signal: controller.signal },
        })
        const mapped = response.data.map((item) => ({
          value: item.video_id,
          label: item.title,
          channel_name: item.channel_title,
          language: "",
        }))
        setOptions(mapped)
        setLoading(false)
      } catch (error) {
        if (isAbortedError(error)) return
        setOptions([])
        setLoading(false)
      }
    }, DEBOUNCED_DELAY_MSEC)

    return () => {
      clearTimeout(timeout)
      controller.abort()
    }
  }, [searchTerm])

  return { options, loading }
}

export default useDebouncedSearch

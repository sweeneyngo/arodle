import { useEffect, useState } from "react"
import { VideoResponseSchema } from "@/types/responses"
import { Video } from "@/types/schemas"
import { apiRequest } from "@/utils/api"
import { isAbortedError } from "@/utils/errors"

export default function BrowsePage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [sortBy, setSortBy] = useState("published_at")
  const [order, setOrder] = useState("desc")
  const [channel, setChannel] = useState("")

  useEffect(() => {
    const controller = new AbortController()
    const fetchVideos = async () => {
      try {
        const query = new URLSearchParams({
          sort: sortBy,
          order,
          ...(channel ? { channel } : {}),
        }).toString()

        const result = await apiRequest({
          endpoint: `api/admin/videos?${query}`,
          method: "GET",
          schema: VideoResponseSchema,
          config: {
            signal: controller.signal,
          },
        })
        setVideos(result.data)
      } catch (error) {
        if (isAbortedError(error)) return
        console.error("Failed to fetch videos:", error)
      }
    }
    fetchVideos()
    return () => controller.abort()
  }, [sortBy, order, channel]) // refetch when filters change

  return (
    <div className="mx-auto min-h-dvh w-full max-w-6xl px-4 pt-16">
      {/* Filters */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div>
          <label className="mr-2 text-sm font-medium">Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded border p-1 text-sm"
          >
            <option value="published_at">Published Date</option>
            <option value="view_count">Views</option>
            <option value="like_count">Likes</option>
          </select>
        </div>

        <div>
          <label className="mr-2 text-sm font-medium">Order:</label>
          <select
            value={order}
            onChange={(e) => setOrder(e.target.value)}
            className="rounded border p-1 text-sm"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

        <div>
          <input
            type="text"
            placeholder="Filter by channel..."
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="rounded border p-1 text-sm"
          />
        </div>
      </div>

      {/* Videos */}
      <section>
        {videos.length === 0 ? (
          <p className="text-muted-foreground text-center">
            No videos available.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            {videos.map((video) => (
              <a
                key={video.video_id}
                href={`https://www.youtube.com/watch?v=${video.video_id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex flex-col overflow-hidden border shadow transition-all duration-300 hover:shadow-lg"
              >
                <div className="relative w-full overflow-hidden">
                  <img
                    src={`https://i.ytimg.com/vi/${video.video_id}/maxresdefault.jpg`}
                    alt={video.title}
                    className="h-48 w-full object-cover opacity-95 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="flex flex-col gap-1 p-3">
                  <p className="text-xs">{video.title}</p>
                  <p className="text-muted-foreground text-xs">
                    by {video.channel_title}
                  </p>
                  <div className="text-muted-foreground flex justify-between text-xs">
                    <span>{video.view_count.toLocaleString()} views</span>
                    <span>
                      {new Date(video.published_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

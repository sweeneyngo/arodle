package handlers

import (
	"net/http"
	"server/internal/response"
	"server/pkg/store"

	"github.com/gorilla/mux"
	"github.com/jmoiron/sqlx"
)

type UserDB struct {
	DB *sqlx.DB
}

func HealthCheckHandler(w http.ResponseWriter, r *http.Request) {
	writeSuccess(w, http.StatusOK, "OK")
}

func (client *UserDB) GetVideosHandler(w http.ResponseWriter, r *http.Request) {

	// Parse query params
	q := r.URL.Query()

	sortBy := q.Get("sort") // e.g. "published_at", "view_count", "like_count"
	order := q.Get("order") // "asc" or "desc"
	channel := q.Get("channel")

	// Build filter/sort options struct
	options := store.VideoQueryOptions{
		SortBy:  sortBy,
		Order:   order,
		Channel: channel,
	}

	videos, err := store.GetVideosWithOptions(client.DB, options)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch videos")
		return
	}
	response := response.FromModels(videos)
	writeSuccess(w, http.StatusOK, response)
}

func (client *UserDB) GetVideoByIDHandler(w http.ResponseWriter, r *http.Request) {
	vars := mux.Vars(r)
	videoID := vars["id"]

	video, err := store.GetVideoByID(client.DB, videoID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch video")
		return
	}
	if video == nil {
		writeError(w, http.StatusNotFound, "Video not found")
		return
	}
	response := response.FromModel(video)
	writeSuccess(w, http.StatusOK, response)
}

// Get a random video for each date
func (client *UserDB) GetDailyVideoHandler(w http.ResponseWriter, r *http.Request) {
	video, err := store.GetDailyVideo(client.DB)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to fetch video")
		return
	}
	if video == nil {
		writeError(w, http.StatusNotFound, "No videos found")
		return
	}
	response := response.FromMinimalModel(video)
	writeSuccess(w, http.StatusOK, response)
}

func (client *UserDB) SearchVideosHandler(w http.ResponseWriter, r *http.Request) {
	query := r.URL.Query().Get("keyword")
	if query == "" {
		writeError(w, http.StatusBadRequest, "Query parameter is required")
		return
	}

	videos, err := store.SearchVideos(client.DB, query)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "Failed to search videos")
		return
	}
	if len(videos) == 0 {
		writeError(w, http.StatusNotFound, "No videos found")
		return
	}
	response := response.FromSearchModels(videos)
	writeSuccess(w, http.StatusOK, response)
}

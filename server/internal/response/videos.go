package response

import (
	"server/pkg/models"
)

type YouTubeVideoResponse struct {
	Title        string `json:"title"`
	VideoID      string `json:"video_id"`
	ChannelTitle string `json:"channel_title"`
	ChannelID    string `json:"channel_id"`
	ThumbnailURL string `json:"thumbnail_url"`
	PublishedAt  string `json:"published_at"`
	ViewCount    int    `json:"view_count"`
	LikeCount    int    `json:"like_count"`
	VideoLength  int    `json:"video_length"` // ISO 8601 duration format
}

type MinimalYouTubeVideoResponse struct {
	VideoID string `json:"video_id"`
}

type YouTubeVideoSearchResponse struct {
	VideoID      string `json:"video_id"`
	Title        string `json:"title"`
	ChannelTitle string `json:"channel_title"`
}

func FromModel(v *models.YouTubeVideo) YouTubeVideoResponse {
	return YouTubeVideoResponse{
		Title:        v.Title,
		VideoID:      v.VideoID,
		ChannelTitle: v.ChannelTitle,
		ChannelID:    v.ChannelID,
		ThumbnailURL: v.ThumbnailURL,
		PublishedAt:  v.PublishedAt,
		ViewCount:    v.ViewCount,
		LikeCount:    v.LikeCount,
		VideoLength:  v.VideoLength, // Assuming VideoLength is already in ISO 8601 format
	}
}

func FromMinimalModel(v *models.YouTubeVideo) MinimalYouTubeVideoResponse {
	return MinimalYouTubeVideoResponse{
		VideoID: v.VideoID,
	}
}

func FromSearchModel(v *models.YouTubeVideo) YouTubeVideoSearchResponse {
	return YouTubeVideoSearchResponse{
		VideoID:      v.VideoID,
		Title:        v.Title,
		ChannelTitle: v.ChannelTitle,
	}
}

func FromModels(videos []models.YouTubeVideo) []YouTubeVideoResponse {
	responses := make([]YouTubeVideoResponse, len(videos))
	for i, v := range videos {
		responses[i] = FromModel(&v)
	}
	return responses
}

func FromMinimalModels(videos []models.YouTubeVideo) []MinimalYouTubeVideoResponse {
	responses := make([]MinimalYouTubeVideoResponse, len(videos))
	for i, v := range videos {
		responses[i] = FromMinimalModel(&v)
	}
	return responses
}

func FromSearchModels(videos []models.YouTubeVideo) []YouTubeVideoSearchResponse {
	responses := make([]YouTubeVideoSearchResponse, len(videos))
	for i, v := range videos {
		responses[i] = FromSearchModel(&v)
	}
	return responses
}

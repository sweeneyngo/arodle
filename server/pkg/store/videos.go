package store

import (
	"fmt"
	"log"

	"server/pkg/models"
	_ "server/pkg/utils"

	"github.com/jmoiron/sqlx"
	_ "github.com/mattn/go-sqlite3"
)

const SQL_MAX_PARAMS = 999 // For SQLite versions prior to 3.32.0 (2020-05-22)
const PARAMS_PER_VIDEO = 10

type VideoQueryOptions struct {
	SortBy  string
	Order   string
	Channel string
}

func GetVideos(db *sqlx.DB) ([]models.YouTubeVideo, error) {
	// Call the version with options, passing defaults
	return GetVideosWithOptions(db, VideoQueryOptions{})
}

func GetVideosWithOptions(db *sqlx.DB, opts VideoQueryOptions) ([]models.YouTubeVideo, error) {
	// Base query
	query := `SELECT * FROM youtubevideo WHERE 1=1`
	args := []interface{}{}

	// Filters
	if opts.Channel != "" {
		query += " AND channel_title = ?"
		args = append(args, opts.Channel)
	}

	// Sorting
	sortBy := "published_at"
	if opts.SortBy != "" {
		switch opts.SortBy {
		case "view_count", "like_count", "published_at":
			sortBy = opts.SortBy
		}
	}

	order := "DESC"
	if opts.Order == "asc" {
		order = "ASC"
	}

	query += fmt.Sprintf(" ORDER BY %s %s", sortBy, order)

	// Execute
	var videos []models.YouTubeVideo
	if err := db.Select(&videos, query, args...); err != nil {
		log.Printf("Error querying videos: %v", err)
		return nil, err
	}

	return videos, nil
}

func GetVideoByID(db *sqlx.DB, id string) (*models.YouTubeVideo, error) {
	query := "SELECT * FROM youtubevideo WHERE id = ?"
	var video models.YouTubeVideo
	if err := db.Get(&video, query, id); err != nil {
		log.Printf("Error querying video by ID %s: %v", id, err)
		return nil, err
	}
	return &video, nil
}

func GetDailyVideo(db *sqlx.DB) (*models.YouTubeVideo, error) {
	ds := GetDailySelector()
	if ds == nil {
		return nil, fmt.Errorf("daily selector is not initialized")
	}
	return ds.GetToday()
}

func SearchVideos(db *sqlx.DB, keyword string) ([]models.YouTubeVideo, error) {
	query := "SELECT * FROM youtubevideo WHERE title LIKE ?"
	likeKeyword := "%" + keyword + "%"
	var videos []models.YouTubeVideo
	if err := db.Select(&videos, query, likeKeyword, likeKeyword); err != nil {
		log.Printf("Error searching videos with keyword '%s': %v", keyword, err)
		return nil, err
	}
	return videos, nil
}

func AddVideo(db *sqlx.DB, video *models.YouTubeVideo) error {
	query := `INSERT INTO youtubevideo (
			video_id, title, description, channel_title,
			channel_id, thumbnail_url, published_at,
			view_count, like_count, video_length
		) VALUES (
			:video_id, :title, :description, :channel_title,
			:channel_id, :thumbnail_url, :published_at,
			:view_count, :like_count, :video_length
		)
		ON CONFLICT(video_id) DO NOTHING;`

	_, err := db.NamedExec(query, video)
	if err != nil {
		log.Printf("Error adding video %s: %v", video.VideoID, err)
		return err
	}
	return nil
}

func UpsertVideosBatch(db *sqlx.DB, videos []models.YouTubeVideo) error {
	maxBatchSize := SQL_MAX_PARAMS / PARAMS_PER_VIDEO
	for i := 0; i < len(videos); i += maxBatchSize {
		end := i + maxBatchSize
		end = min(end, len(videos))
		batch := videos[i:end]
		if err := upsertVideos(db, batch); err != nil {
			return err
		}
	}
	return nil
}

func upsertVideos(db *sqlx.DB, videos []models.YouTubeVideo) error {

	// If no videos, return early
	if len(videos) == 0 {
		return nil
	}

	tx := db.MustBegin()
	for _, v := range videos {
		_, err := tx.Exec(`
		INSERT INTO youtubevideo (title, description, video_id, channel_title, channel_id, thumbnail_url, published_at, view_count, like_count, video_length)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
		ON CONFLICT(video_id) DO UPDATE SET
			title=excluded.title,
			description=excluded.description,
			video_id=excluded.video_id,
			channel_title=excluded.channel_title,
			channel_id=excluded.channel_id,
			thumbnail_url=excluded.thumbnail_url,
			published_at=excluded.published_at,
			view_count=excluded.view_count,
			like_count=excluded.like_count,
			video_length=excluded.video_length
	`,
			v.Title, v.Description, v.VideoID, v.ChannelTitle, v.ChannelID,
			v.ThumbnailURL, v.PublishedAt, v.ViewCount, v.LikeCount, v.VideoLength,
		)
		if err != nil {
			tx.Rollback()
			return err
		}
	}
	return tx.Commit()
}

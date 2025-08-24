package store

import (
	"fmt"
	"sort"
	"strconv"
	"sync"
	"time"

	"server/pkg/models"
	"server/pkg/utils"

	"github.com/jmoiron/sqlx"
)

type DailySelector struct {
	ring   *utils.HashRing
	lookup map[string]*models.YouTubeVideo
}

var (
	dailySelector *DailySelector
	once          sync.Once
)

// InitializeDailySelector loads videos from DB and creates the singleton DailySelector.
// Call this once during startup or whenever you want to refresh the selector.
func InitializeDailySelector(db *sqlx.DB) error {
	var initErr error
	once.Do(func() {
		videos, err := GetVideos(db)
		if err != nil {
			initErr = fmt.Errorf("failed to fetch videos for daily selector: %w", err)
			return
		}
		dailySelector = NewDailySelector(videos)
	})
	return initErr
}

func GetDailySelector() *DailySelector {
	return dailySelector
}

// NewDailySelector builds the selector from a slice of videos.
// You should call this once during startup or when the video list changes.
func NewDailySelector(videos []models.YouTubeVideo) *DailySelector {
	ds := &DailySelector{
		ring:   utils.NewHashRing(),
		lookup: make(map[string]*models.YouTubeVideo),
	}

	// Sort videos for consistency (optional, but helps with predictability)
	sort.Slice(videos, func(i, j int) bool {
		return videos[i].ID < videos[j].ID
	})

	for _, v := range videos {
		id := strconv.Itoa(v.ID)
		ds.ring.Add(id)
		v := v // capture loop variable
		ds.lookup[id] = &v
	}

	return ds
}

func (ds *DailySelector) AddVideo(video models.YouTubeVideo) {
	id := strconv.Itoa(video.ID)
	ds.ring.Add(id)
	v := video // capture loop variable
	ds.lookup[id] = &v
}

func (ds *DailySelector) RemoveVideo(video models.YouTubeVideo) {
	id := strconv.Itoa(video.ID)
	ds.ring.Remove(id)
	delete(ds.lookup, id)
}

// GetVideoForDate returns the video for a given UTC day
func (ds *DailySelector) GetVideoForDate(date time.Time) (*models.YouTubeVideo, error) {
	key := date.Format("2000-01-01")
	videoID := ds.ring.Get(key)

	if video, ok := ds.lookup[videoID]; ok {
		return video, nil
	}
	return nil, fmt.Errorf("video not found for key: %s", key)
}

// GetToday returns today's video in UTC
func (ds *DailySelector) GetToday() (*models.YouTubeVideo, error) {
	return ds.GetVideoForDate(time.Now().UTC())
}

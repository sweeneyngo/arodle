package youtube

import (
	"context"
	"fmt"
	"log"
	"os"
	"strings"
	"time"

	"server/pkg/models"
	"server/pkg/utils"

	"github.com/joho/godotenv"
	"google.golang.org/api/option"
	"google.golang.org/api/youtube/v3"
)

const DelayBetweenRequests = 2 * time.Second

type YouTubeAPI interface {
	SearchVideoIDs(query string, maxPages int, after, before string) ([]string, error)
	GetMetadata(videoIDs []string) ([]models.YouTubeAPIVideo, error)
}

func GetYouTubeService() *youtube.Service {
	err := godotenv.Load()
	if err != nil {
		log.Fatal("Error loading .env")
	}
	apiKey := os.Getenv("YOUTUBE_API_KEY")

	// Initialize YouTube service with API key
	ctx := context.Background()
	service, err := youtube.NewService(ctx, option.WithAPIKey(apiKey))
	if err != nil {
		log.Fatalf("Error creating YouTube service: %v", err)
	}
	return service
}

func FetchVideoIDs(service *youtube.Service, query string, maxPages int, publishedAfter string, publishedBefore string) ([]string, error) {
	var videoIDs []string
	pageToken := ""
	seen := make(map[string]bool)

	for pageCount := 0; pageCount < maxPages; pageCount++ {
		call := service.Search.List([]string{"id"}).
			Q(query).
			Type("video").
			Order("date").
			MaxResults(50).
			PageToken(pageToken)

		if publishedAfter != "" {
			call = call.PublishedAfter(publishedAfter)
		}
		if publishedBefore != "" {
			call = call.PublishedBefore(publishedBefore)
		}

		resp, err := call.Do()
		if err != nil {
			return nil, fmt.Errorf("error fetching search results: %w", err)
		}

		for _, item := range resp.Items {
			if vid := item.Id.VideoId; !seen[vid] {
				videoIDs = append(videoIDs, vid)
				seen[vid] = true
			}
		}

		log.Printf("📦 Fetched page %d with %d video IDs", pageCount+1, len(videoIDs))

		if resp.NextPageToken == "" {
			log.Println("Reached the end of search results, exiting.")
			break
		}
		pageToken = resp.NextPageToken
		log.Println("Received next page token!")
		if pageCount+1 >= maxPages {
			log.Printf("Reached maximum pages (%d), exiting.", maxPages)
			break
		}
		time.Sleep(DelayBetweenRequests)
	}

	return videoIDs, nil
}

func FetchVideoMetadata(service *youtube.Service, videoIDs []string) ([]models.YouTubeAPIVideo, error) {
	var results []models.YouTubeAPIVideo

	for i := 0; i < len(videoIDs); i += 50 {
		end := min(i+50, len(videoIDs))
		ids := videoIDs[i:end]
		call := service.Videos.List([]string{"snippet", "statistics", "contentDetails"}).
			Id(ids...)

		resp, err := call.Do()
		if err != nil {
			return nil, fmt.Errorf("error fetching video metadata: %w", err)
		}

		for _, item := range resp.Items {
			video := models.YouTubeAPIVideo{
				Title:        item.Snippet.Title,
				Description:  item.Snippet.Description,
				VideoID:      item.Id,
				ChannelTitle: item.Snippet.ChannelTitle,
				ChannelID:    item.Snippet.ChannelId,
				ThumbnailURL: item.Snippet.Thumbnails.Default.Url,
				PublishedAt:  item.Snippet.PublishedAt,
				ViewCount:    item.Statistics.ViewCount,
				LikeCount:    item.Statistics.LikeCount,
				VideoLength:  item.ContentDetails.Duration, // ISO 8601 duration format
			}
			results = append(results, video)

		}
		time.Sleep(DelayBetweenRequests)
	}

	return results, nil
}

func SearchVideos(service *youtube.Service, queries []string, maxPages int, publishedAfter string, publishedBefore string) ([]models.YouTubeAPIVideo, error) {
	query := strings.Join(queries, " OR ")
	videoIDs, err := FetchVideoIDs(service, query, maxPages, publishedAfter, publishedBefore)
	if err != nil {
		if strings.Contains(err.Error(), "quota") {
			return nil, fmt.Errorf("YouTube API quota exceeded")
		}
		return nil, fmt.Errorf("error fetching video IDs: %w", err)
	}

	if len(videoIDs) == 0 {
		fmt.Println("No videos found for the given queries and date range.")
		return []models.YouTubeAPIVideo{}, nil
	}

	fmt.Printf("Found %d video IDs.\n", len(videoIDs))

	videos, err := FetchVideoMetadata(service, videoIDs)
	if err != nil {
		return nil, fmt.Errorf("error fetching video metadata: %w", err)
	}

	return videos, nil
}

func Search() ([]models.YouTubeAPIVideo, error) {
	service := GetYouTubeService()

	if service == nil {
		return nil, fmt.Errorf("failed to create YouTube service")
	}

	// Append to result
	var allVideos []models.YouTubeAPIVideo
	// ranges := utils.GetYouTubeYearRanges(utils.StartYear, utils.CurrentYear())
	ranges := utils.GetYouTubeYearRanges(utils.CurrentYear(), utils.CurrentYear())
	for _, r := range ranges {
		fmt.Printf("Searching videos from %s to %s\n", r.Start, r.End)
		videos, err := SearchVideos(service, utils.SearchQueries, utils.MaxPages, r.Start, r.End)
		if err != nil {
			return nil, fmt.Errorf("error searching videos: %w", err)
		}
		allVideos = append(allVideos, videos...)
	}
	return allVideos, nil
}

package mapper

import (
	"server/pkg/models"
	"server/pkg/utils"
)

func MapYouTubeAPIVideoToDB(apiVideo models.YouTubeAPIVideo) (models.YouTubeVideo, error) {
	videoLengthMinutes, videoLengthSeconds, err := utils.ParseVideoLength(apiVideo.VideoLength)
	if err != nil {
		return models.YouTubeVideo{}, err
	}
	videoLength := videoLengthMinutes*60 + videoLengthSeconds

	return models.YouTubeVideo{
		Title:        apiVideo.Title,
		Description:  apiVideo.Description,
		VideoID:      apiVideo.VideoID,
		ChannelTitle: apiVideo.ChannelTitle,
		ChannelID:    apiVideo.ChannelID,
		ThumbnailURL: apiVideo.ThumbnailURL,
		PublishedAt:  apiVideo.PublishedAt,
		ViewCount:    int(apiVideo.ViewCount),
		LikeCount:    int(apiVideo.LikeCount),
		VideoLength:  videoLength,
	}, nil
}

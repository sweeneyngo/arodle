package models

type YouTubeAPIVideo struct {
	Title        string
	Description  string
	VideoID      string
	ChannelTitle string
	ChannelID    string
	ThumbnailURL string
	PublishedAt  string
	ViewCount    uint64
	LikeCount    uint64
	VideoLength  string
}

type YouTubeVideo struct {
	ID           int    `db:"id"`
	Title        string `db:"title"`
	Description  string `db:"description"`
	VideoID      string `db:"video_id"`
	ChannelTitle string `db:"channel_title"`
	ChannelID    string `db:"channel_id"`
	ThumbnailURL string `db:"thumbnail_url"`
	PublishedAt  string `db:"published_at"`
	ViewCount    int    `db:"view_count"`
	LikeCount    int    `db:"like_count"`
	VideoLength  int    `db:"video_length"`
}

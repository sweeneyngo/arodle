package main

import (
	"fmt"
	"server/pkg/mapper"
	"server/pkg/models"
	"server/pkg/store"
	"server/pkg/youtube"

	"github.com/jmoiron/sqlx"
	_ "github.com/mattn/go-sqlite3"
)

func FetchAndUpdateVideos(db *sqlx.DB) error {
	apiVideos, err := youtube.Search()
	if err != nil {
		return err
	}

	var dbVideos []models.YouTubeVideo
	for _, v := range apiVideos {
		newVideos, err := mapper.MapYouTubeAPIVideoToDB(v)
		if err != nil {
			return fmt.Errorf("error mapping video %s: %w", v.VideoID, err)
		}
		dbVideos = append(dbVideos, newVideos)
	}

	if err := store.UpsertVideosBatch(db, dbVideos); err != nil {
		return fmt.Errorf("error upserting videos: %w", err)
	}

	fmt.Printf("Upserted %d videos into DB\n", len(dbVideos))
	return nil
}

func main() {
	db, err := sqlx.Connect("sqlite3", "arodle.db")
	if err != nil {
		panic(err)
	}
	defer db.Close()

	if err := FetchAndUpdateVideos(db); err != nil {
		fmt.Printf("Error fetching and updating videos: %v\n", err)
	} else {
		fmt.Println("Successfully fetched and updated videos.")
	}
}

package vocadb

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
)

type PV struct {
	Author      string `json:"author"`
	Disabled    bool   `json:"disabled"`
	ID          int    `json:"id"`
	Length      int    `json:"length"`
	Name        string `json:"name"`
	PublishDate string `json:"publishDate"` // or time.Time
	PVID        string `json:"pvId"`
	Service     string `json:"service"`
	PVType      string `json:"pvType"`
	ThumbURL    string `json:"thumbUrl"`
	URL         string `json:"url"`
}

// NOTE: Important fields: artistString (title), id, name
type VocaDBSong struct {
	ArtistString    string `json:"artistString"`
	CreateDate      string `json:"createDate"`
	DefaultName     string `json:"defaultName"`
	DefaultNameLang string `json:"defaultNameLanguage"`
	FavoritedTimes  int    `json:"favoritedTimes"`
	ID              int    `json:"id"`
	LengthSeconds   int    `json:"lengthSeconds"`
	Name            string `json:"name"`
	PubDate         string `json:"publishDate"`
	PVServices      string `json:"pvServices"`
	RatingScore     int    `json:"ratingScore"`
	SongType        string `json:"songType"`
	Status          string `json:"status"`
	Version         int    `json:"version"`
}

type VocaDBSongDerived struct {
	ArtistString        string `json:"artistString"`
	CreateDate          string `json:"createDate"` // or time.Time if parsed
	DefaultName         string `json:"defaultName"`
	DefaultNameLanguage string `json:"defaultNameLanguage"`
	FavoritedTimes      int    `json:"favoritedTimes"`
	ID                  int    `json:"id"`
	LengthSeconds       int    `json:"lengthSeconds"`
	Name                string `json:"name"`
	OriginalVersionID   int    `json:"originalVersionId"`
	PublishDate         string `json:"publishDate"` // or time.Time
	PVs                 []PV   `json:"pvs"`
	PVServices          string `json:"pvServices"`
	RatingScore         int    `json:"ratingScore"`
	SongType            string `json:"songType"`
	Status              string `json:"status"`
	Version             int    `json:"version"`
}

type VocaDBSongListResponse struct {
	Items      []VocaDBSong `json:"items"`
	Term       string       `json:"term"`
	TotalCount int          `json:"totalCount"`
}

func GetVideos() ([]string, error) {
	var songListResponse VocaDBSongListResponse
	req, err := http.NewRequest("GET", "https://vocadb.net/api/songs?artistId[]=21545&status=Finished&start=0&maxResults=1", nil)
	if err != nil {
		log.Fatalf("failed to create request: %v", err)
	}

	// Set custom User-Agent
	req.Header.Set("User-Agent", "Arodle/1.0 (contact: ifuxyl@gmail.com)")

	client := &http.Client{}
	resp, err := client.Do(req)
	if err != nil {
		log.Fatalf("failed to send request: %v", err)
	}

	// Parse resp
	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("failed to fetch songs: %s", resp.Status)
	}
	defer resp.Body.Close()
	err = json.NewDecoder(resp.Body).Decode(&songListResponse)
	if err != nil {
		return nil, fmt.Errorf("failed to decode response: %w", err)
	}

	fmt.Print("Fetched songs: ", len(songListResponse.Items), "\n")
	songs := songListResponse.Items

	// Get derived PVs
	for _, song := range songs {
		fmt.Printf("Song: %s, ID: %d\n", song.Name, song.ID)
		url := fmt.Sprintf("https://vocadb.net/api/songs/%d/derived?fields=PVs", song.ID)
		req, err := http.NewRequest("GET", url, nil)
		if err != nil {
			log.Fatalf("failed to create request: %v", err)
		}

		// Set custom User-Agent
		req.Header.Set("User-Agent", "Arodle/1.0 (contact: ifuxyl@gmail.com)")

		client := &http.Client{}
		resp, err := client.Do(req)
		if err != nil {
			log.Fatalf("failed to send request: %v", err)
		}

		if resp.StatusCode != http.StatusOK {
			return nil, fmt.Errorf("failed to fetch songs: %s", resp.Status)
		}
		defer resp.Body.Close()
		var songs []VocaDBSongDerived
		err = json.NewDecoder(resp.Body).Decode(&songs)
		if err != nil {
			log.Fatalf("failed to decode response: %v", err)
			return nil, fmt.Errorf("failed to decode response: %w", err)
		}

		fmt.Print("Fetched derived songs: ", len(songs), "\n")
		for _, derived := range songs {
			fmt.Printf("Song: %s, ID: %d, PVs: %d\n", derived.Name, derived.ID, len(derived.PVs))
			for _, pv := range derived.PVs {
				fmt.Printf("  PV: %s, Service: %s, URL: %s\n", pv.Name, pv.Service, pv.URL)
			}
		}
	}

	return nil, nil
}

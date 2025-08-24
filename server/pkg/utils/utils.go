package utils

import (
	"errors"
	"regexp"
	"strconv"
	"time"
)

type MonthRange struct {
	Start string
	End   string
}

// monthRanges returns a slice of MonthRange structs for each month in the given year range.
// The dateFormat parameter lets you specify the output format (e.g., "2006-01-02", RFC3339, etc.).
func monthRanges(startYear, endYear int, dateFormat string) []MonthRange {
	var ranges []MonthRange
	for year := startYear; year <= endYear; year++ {
		for month := 1; month <= 12; month++ {
			start := time.Date(year, time.Month(month), 1, 0, 0, 0, 0, time.UTC)

			end := time.Date(year, time.Month(month+1), 0, 23, 59, 59, 0, time.UTC)
			ranges = append(ranges, MonthRange{
				Start: start.Format(dateFormat),
				End:   end.Format(dateFormat),
			})
		}
	}
	return ranges
}

// yearRanges returns a slice of MonthRange structs for each year in the given range.
func yearRanges(startYear, endYear int, dateFormat string) []MonthRange {
	var ranges []MonthRange
	for year := startYear; year <= endYear; year++ {
		start := time.Date(year, 1, 1, 0, 0, 0, 0, time.UTC)
		end := time.Date(year, 12, 31, 23, 59, 59, 0, time.UTC)
		ranges = append(ranges, MonthRange{
			Start: start.Format(dateFormat),
			End:   end.Format(dateFormat),
		})
	}
	return ranges
}

func CurrentYear() int {
	return time.Now().Year()
}

func GetYouTubeMonthRanges(startYear, endYear int) []MonthRange {
	// Use RFC3339 format for YouTube API compatibility
	return monthRanges(startYear, endYear, time.RFC3339)
}

func GetYouTubeYearRanges(startYear, endYear int) []MonthRange {
	// Use RFC3339 format for YouTube API compatibility
	return yearRanges(startYear, endYear, time.RFC3339)
}

// ParseVideoLength parses an ISO 8601 duration string (e.g., "PT5M30S") and returns the length in minutes and seconds.
func ParseVideoLength(duration string) (int, int, error) {
	re := regexp.MustCompile(`PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?`)
	matches := re.FindStringSubmatch(duration)
	if matches == nil {
		return 0, 0, errors.New("invalid duration format")
	}

	hours, minutes, seconds := 0, 0, 0
	var err error

	if matches[1] != "" {
		hours, err = strconv.Atoi(matches[1])
		if err != nil {
			return 0, 0, err
		}
	}
	if matches[2] != "" {
		minutes, err = strconv.Atoi(matches[2])
		if err != nil {
			return 0, 0, err
		}
	}
	if matches[3] != "" {
		seconds, err = strconv.Atoi(matches[3])
		if err != nil {
			return 0, 0, err
		}
	}

	totalMinutes := hours*60 + minutes
	return totalMinutes, seconds, nil
}

func FormatToSQLTimestamp(isoTime string) (string, error) {
	t, err := time.Parse(time.RFC3339, isoTime)
	if err != nil {
		return "", err
	}
	return t.Format("2006-01-02 15:04:05.000000"), nil
}

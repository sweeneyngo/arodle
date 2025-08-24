package utils

import (
	"testing"
	"time"
)

func TestMonthRanges(t *testing.T) {
	ranges := monthRanges(2023, 2023, "2006-01-02")
	if len(ranges) != 12 {
		t.Errorf("expected 12 month ranges, got %d", len(ranges))
	}

	expectedStart := "2023-01-01"
	expectedEnd := "2023-01-31"

	if ranges[0].Start != expectedStart {
		t.Errorf("expected start %s, got %s", expectedStart, ranges[0].Start)
	}
	if ranges[0].End != expectedEnd {
		t.Errorf("expected end %s, got %s", expectedEnd, ranges[0].End)
	}
}

func TestYearRanges(t *testing.T) {
	ranges := yearRanges(2022, 2023, "2006-01-02")
	if len(ranges) != 2 {
		t.Errorf("expected 2 year ranges, got %d", len(ranges))
	}

	expectedStart := "2022-01-01"
	expectedEnd := "2022-12-31"

	if ranges[0].Start != expectedStart {
		t.Errorf("expected start %s, got %s", expectedStart, ranges[0].Start)
	}
	if ranges[0].End != expectedEnd {
		t.Errorf("expected end %s, got %s", expectedEnd, ranges[0].End)
	}
}

func TestCurrentYear(t *testing.T) {
	year := CurrentYear()
	expected := time.Now().Year()
	if year != expected {
		t.Errorf("expected year %d, got %d", expected, year)
	}
}

func TestGetYouTubeMonthRanges(t *testing.T) {
	ranges := GetYouTubeMonthRanges(2024, 2024)
	if len(ranges) != 12 {
		t.Errorf("expected 12 month ranges, got %d", len(ranges))
	}

	_, err := time.Parse(time.RFC3339, ranges[0].Start)
	if err != nil {
		t.Errorf("invalid RFC3339 date format for start: %v", err)
	}
}

func TestGetYouTubeYearRanges(t *testing.T) {
	ranges := GetYouTubeYearRanges(2023, 2024)
	if len(ranges) != 2 {
		t.Errorf("expected 2 year ranges, got %d", len(ranges))
	}

	_, err := time.Parse(time.RFC3339, ranges[0].End)
	if err != nil {
		t.Errorf("invalid RFC3339 date format for end: %v", err)
	}
}

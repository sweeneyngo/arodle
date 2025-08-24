package main

import (
	"database/sql"
	"log"
	"os"

	_ "github.com/mattn/go-sqlite3"
	"github.com/pressly/goose/v3"

	_ "server/pkg/database/migrations"
)

func main() {
	if len(os.Args) < 3 {
		log.Fatalf("Usage: migrate <command> <database-file>")
	}

	command := os.Args[1] // up, down, reset, redo, status, etc.
	dbPath := os.Args[2]

	db, err := sql.Open("sqlite3", dbPath)
	if err != nil {
		log.Fatalf("Failed to open DB: %v", err)
	}
	defer db.Close()

	// Point goose at your migrations folder
	migrationsDir := "pkg/database/migrations"

	switch command {
	case "up":
		err = goose.Up(db, migrationsDir)
	case "down":
		// rolls back the most recent migration
		err = goose.Down(db, migrationsDir)
	case "reset":
		// rolls back *all* migrations
		err = goose.Reset(db, migrationsDir)
	case "redo":
		// roll back the most recent, then re-apply it
		err = goose.Redo(db, migrationsDir)
	case "status":
		err = goose.Status(db, migrationsDir)
	default:
		log.Fatalf("Unknown command: %s\nValid commands: up, down, reset, redo, status", command)
	}

	if err != nil {
		log.Fatalf("Goose command failed: %v", err)
	}
}

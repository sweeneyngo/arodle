package main

import (
	"log"
	"server/internal/server"
	"server/pkg/database"
	"server/pkg/store"
	"server/pkg/utils"
)

func main() {
	var err error
	db, err := database.Connect(utils.DatabasePath)
	if err != nil {
		log.Fatalf("Failed to connect to DB: %v", err)
	}
	defer db.Close()

	store.InitializeDailySelector(db)

	const isTest bool = true
	if err := server.StartServer(utils.Port, db, isTest); err != nil {
		log.Fatalf("Server error: %v", err)
	}
}

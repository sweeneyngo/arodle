package server

import (
	"log"
	"net/http"
	"server/internal/handlers"

	"github.com/gorilla/mux"
	"github.com/jmoiron/sqlx"
)

func NewRouter(db *sqlx.DB) *mux.Router {
	router := mux.NewRouter().StrictSlash(true)

	router.HandleFunc("/api/health", handlers.HealthCheckHandler).Methods(http.MethodGet)

	videoHandler := &handlers.UserDB{DB: db}
	router.HandleFunc("/api/videos/daily", videoHandler.GetDailyVideoHandler).Methods(http.MethodGet)
	router.HandleFunc("/api/videos/search", videoHandler.SearchVideosHandler).Methods(http.MethodGet)

	adminRouter := router.PathPrefix("/api/admin").Subrouter()
	adminRouter.HandleFunc("/videos", videoHandler.GetVideosHandler).Methods(http.MethodGet)
	adminRouter.HandleFunc("/videos/{id}", videoHandler.GetVideoByIDHandler).Methods(http.MethodGet)
	return router
}

func StartServer(addr string, db *sqlx.DB, isTest bool) error {
	router := NewRouter(db)
	log.Printf("Starting server on %s", addr)
	if isTest {
		return http.ListenAndServe(addr, router)
	}
	return http.ListenAndServeTLS(addr, "cert.pem", "key.pem", router)
}

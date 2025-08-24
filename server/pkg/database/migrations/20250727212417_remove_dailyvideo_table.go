package migrations

import (
	"context"
	"database/sql"

	"github.com/pressly/goose/v3"
)

func init() {
	goose.AddMigrationContext(upRemoveDailyvideoTable, downRemoveDailyvideoTable)
}

func upRemoveDailyvideoTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is applied.
	_, err := tx.ExecContext(ctx, `
		DROP TABLE IF EXISTS dailyvideo;
	`)
	return err
}

func downRemoveDailyvideoTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is rolled back.
	// ⚠️ Assumes "youtubevideo" table exists for the down migration to succeed.
	_, err := tx.ExecContext(ctx, `
		CREATE TABLE dailyvideo (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			date DATE NOT NULL,
			video_id VARCHAR NOT NULL,
			FOREIGN KEY(video_id) REFERENCES youtubevideo (video_id)
		);
	`)
	return err
}

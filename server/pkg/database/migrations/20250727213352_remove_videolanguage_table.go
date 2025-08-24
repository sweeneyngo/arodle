package migrations

import (
	"context"
	"database/sql"

	"github.com/pressly/goose/v3"
)

func init() {
	goose.AddMigrationContext(upRemoveVideolanguageTable, downRemoveVideolanguageTable)
}

func upRemoveVideolanguageTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is applied.
	_, err := tx.ExecContext(ctx, `
		DROP TABLE IF EXISTS videolanguage;
	`)
	return err
}

func downRemoveVideolanguageTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is rolled back.
	_, err := tx.ExecContext(ctx, `
		CREATE TABLE videolanguage (
			id INTEGER NOT NULL,
			video_id VARCHAR NOT NULL,
			language VARCHAR NOT NULL,
			confidence FLOAT NOT NULL,
			source VARCHAR(6) NOT NULL,
			reviewed BOOLEAN NOT NULL,
			created_at DATETIME NOT NULL,
			last_reviewed_at DATETIME,
			PRIMARY KEY (id),
			FOREIGN KEY(video_id) REFERENCES youtubevideo (video_id),
			UNIQUE (video_id)
		)`)
	return err
}

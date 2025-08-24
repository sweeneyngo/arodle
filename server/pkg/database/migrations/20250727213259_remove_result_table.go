package migrations

import (
	"context"
	"database/sql"

	"github.com/pressly/goose/v3"
)

func init() {
	goose.AddMigrationContext(upRemoveResultTable, downRemoveResultTable)
}

func upRemoveResultTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is applied.
	_, err := tx.ExecContext(ctx, `
		DROP TABLE IF EXISTS result;
	`)
	return err
}

func downRemoveResultTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is rolled back.
	_, err := tx.ExecContext(ctx, `
		CREATE TABLE result (
			id INTEGER NOT NULL,
			user_id INTEGER,
			daily_video_id VARCHAR,
			stage INTEGER NOT NULL,
			num_guesses INTEGER NOT NULL,
			num_skips INTEGER NOT NULL,
			date_started DATETIME NOT NULL,
			date_submitted DATETIME NOT NULL,
			PRIMARY KEY (id),
			FOREIGN KEY(daily_video_id) REFERENCES dailyvideo (id),
			FOREIGN KEY(user_id) REFERENCES user (id)
		)
	`)
	return err
}

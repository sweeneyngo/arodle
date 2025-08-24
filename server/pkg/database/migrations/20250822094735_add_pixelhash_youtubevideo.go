package migrations

import (
	"context"
	"database/sql"

	"github.com/pressly/goose/v3"
)

func init() {
	goose.AddMigrationContext(upAddPixelhashYoutubevideo, downAddPixelhashYoutubevideo)
}

func upAddPixelhashYoutubevideo(ctx context.Context, tx *sql.Tx) error {
	_, err := tx.ExecContext(ctx, `ALTER TABLE youtubevideo ADD COLUMN pixel_hash TEXT;`)
	return err
}

func downAddPixelhashYoutubevideo(ctx context.Context, tx *sql.Tx) error {
	_, err := tx.ExecContext(ctx, `ALTER TABLE youtubevideo DROP COLUMN pixel_hash;`)
	return err
}

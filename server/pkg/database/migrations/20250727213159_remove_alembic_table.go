package migrations

import (
	"context"
	"database/sql"

	"github.com/pressly/goose/v3"
)

func init() {
	goose.AddMigrationContext(upRemoveAlembicTable, downRemoveAlembicTable)
}

func upRemoveAlembicTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is applied.
	_, err := tx.ExecContext(ctx, `
		DROP TABLE IF EXISTS alembic_version
	`)
	return err
}

func downRemoveAlembicTable(ctx context.Context, tx *sql.Tx) error {
	// This code is executed when the migration is rolled back.
	_, err := tx.ExecContext(ctx, `
		CREATE TABLE alembic_version (
			version_num VARCHAR(32) NOT NULL,
			PRIMARY KEY (version_num)
		)
	`)
	return err
}

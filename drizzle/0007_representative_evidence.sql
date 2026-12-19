-- Additive only: existing civic_representatives rows, constraints and statuses are untouched.
ALTER TABLE civic_representatives
 ADD COLUMN IF NOT EXISTS source_title text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS source_dated text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS staleness_note text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS mapping_note text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS import_batch text NOT NULL DEFAULT '',
 ADD COLUMN IF NOT EXISTS verified_on date;
--> statement-breakpoint
-- NOT VALID: rows verified or published before this migration are not rejected; every new or changed row must carry a human verification date.
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'civic_rep_verified_date') THEN
  ALTER TABLE civic_representatives ADD CONSTRAINT civic_rep_verified_date CHECK (status = 'DRAFT' OR verified_on IS NOT NULL) NOT VALID;
 END IF;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS civic_rep_locality_role ON civic_representatives (locality_id, role);

-- Drop the Voximplant numbering source.
-- Deletes that provider's catalog rows, its lease, and its draft.
-- Does not read cdr_records. Does not rewrite other providers.
-- Label-free: startup must not scan cdr_records.
-- One transaction. A failure rolls the deletes and the drops back together.

SET LOCAL lock_timeout = '15s';
SET LOCAL statement_timeout = '600s';

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM "voximplant_sync_state"
    WHERE "id" = 1
      AND "heartbeat_at" IS NOT NULL
      AND "heartbeat_at" >= CURRENT_TIMESTAMP - interval '2 minutes'
  ) THEN
    RAISE EXCEPTION 'voximplant walk is running';
  END IF;
END $$;

DELETE FROM "numbering_free_pstn_excluded" WHERE "provider" = 'Voximplant';
DELETE FROM "free_numbers" WHERE "provider" = 'Voximplant';
DELETE FROM "purchased_numbers" WHERE "provider" = 'Voximplant';
DELETE FROM "numbering_load_snapshot" WHERE "provider" = 'Voximplant';

UPDATE "numbering_catalog_state"
SET "cursor_phase" = '',
    "cursor_after" = '',
    "cursor_epoch" = 0,
    "cursor_provider" = ''
WHERE "id" = 1 AND "cursor_provider" = 'Voximplant';

UPDATE "numbering_catalog_state"
SET "parsed_pass" = ''
WHERE "id" = 1 AND "parsed_pass" LIKE 'provider:Voximplant:%';

DROP TABLE "voximplant_sync_stage";
DROP TABLE "voximplant_sync_state";

ALTER TABLE "numbering_catalog_state"
  DROP CONSTRAINT "numbering_catalog_state_voximplant_scope_check";

ALTER TABLE "numbering_catalog_state"
  DROP COLUMN "voximplant_scope",
  DROP COLUMN "voximplant_parsed",
  DROP COLUMN "voximplant_epoch",
  DROP COLUMN "voximplant_done";

ALTER TABLE "app_settings" DROP COLUMN "voximplantCredentialsCiphertext";

import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { LABEL_FREE_MIGRATIONS } from "../../../scripts/cdr-post-migrate.mjs";

const NAME = "20261207010000_drop_voximplant_source";
const sql = readFileSync(
  path.join(process.cwd(), "prisma/migrations", NAME, "migration.sql"),
  "utf8",
);
const body = sql
  .split("\n")
  .filter((line) => !line.trimStart().startsWith("--"))
  .join("\n");

describe("drop Voximplant source migration", () => {
  it("deletes the catalog, then drops the lease, and stays label-free", () => {
    expect(sql).toContain("SET LOCAL lock_timeout = '15s'");
    expect(sql).toContain("SET LOCAL statement_timeout = '600s'");
    expect(body).toContain("heartbeat_at");
    expect(body).toContain("interval '2 minutes'");
    expect(body).toContain("RAISE EXCEPTION 'voximplant walk is running'");
    expect(body).toContain(
      `DELETE FROM "numbering_free_pstn_excluded" WHERE "provider" = 'Voximplant'`,
    );
    expect(body).toContain(`DELETE FROM "free_numbers" WHERE "provider" = 'Voximplant'`);
    expect(body).toContain(
      `DELETE FROM "purchased_numbers" WHERE "provider" = 'Voximplant'`,
    );
    expect(body).toContain(
      `DELETE FROM "numbering_load_snapshot" WHERE "provider" = 'Voximplant'`,
    );
    expect(body).toContain(`"cursor_provider" = 'Voximplant'`);
    expect(body).toContain(`"parsed_pass" LIKE 'provider:Voximplant:%'`);
    const cursor = body.indexOf(`"cursor_provider" = 'Voximplant'`);
    const pass = body.indexOf(`"parsed_pass" LIKE 'provider:Voximplant:%'`);
    expect(cursor).toBeGreaterThan(0);
    expect(pass).toBeGreaterThan(cursor);
    expect(body.indexOf(`DROP TABLE "voximplant_sync_stage"`)).toBeGreaterThan(pass);
    expect(body.indexOf(`DROP TABLE "voximplant_sync_stage"`)).toBeLessThan(
      body.indexOf(`DROP TABLE "voximplant_sync_state"`),
    );
    expect(body.indexOf(`DELETE FROM "free_numbers"`)).toBeLessThan(
      body.indexOf(`DROP TABLE "voximplant_sync_stage"`),
    );
    expect(body).toContain(`DROP CONSTRAINT "numbering_catalog_state_voximplant_scope_check"`);
    expect(body).toContain(`DROP COLUMN "voximplant_scope"`);
    expect(body).toContain(`DROP COLUMN "voximplant_parsed"`);
    expect(body).toContain(`DROP COLUMN "voximplant_epoch"`);
    expect(body).toContain(`DROP COLUMN "voximplant_done"`);
    expect(body).toContain(`DROP COLUMN "voximplantCredentialsCiphertext"`);
    expect(body.toLowerCase()).not.toContain("cdr_records");
    expect(body).not.toContain("VACUUM");
    expect(body).not.toContain("decorate_generation");
    expect(LABEL_FREE_MIGRATIONS.has(NAME)).toBe(true);
  });
});

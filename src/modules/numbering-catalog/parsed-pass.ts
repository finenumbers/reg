/**
 * «Разобрано» is written when a decorate side starts, from the rows already
 * at or before the cursor. A batch then adds only the rows it committed.
 * The page counts the catalog only while the stored name is still the old one.
 */

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import type { ParsedSnapshot, ProviderKey } from "@/modules/numbering-sync/card-numbers";

/** Same order as PROVIDERS in decorate.ts. The first open epoch is the one walking. */
const SOURCES = [
  {
    name: "SipOut",
    key: "sipout",
    parsed: "sipout_parsed",
    epoch: "sipout_epoch",
    done: "sipout_done",
  },
  {
    name: "Runexis",
    key: "runexis",
    parsed: "runexis_parsed",
    epoch: "runexis_epoch",
    done: "runexis_done",
  },
  { name: "UIS", key: "uis", parsed: "uis_parsed", epoch: "uis_epoch", done: "uis_done" },
  {
    name: "Aurora Telecom",
    key: "aurora",
    parsed: "aurora_parsed",
    epoch: "aurora_epoch",
    done: "aurora_done",
  },
  {
    name: "MTS Exolve",
    key: "exolve",
    parsed: "exolve_parsed",
    epoch: "exolve_epoch",
    done: "exolve_done",
  },
  {
    name: "Voximplant",
    key: "voximplant",
    parsed: "voximplant_parsed",
    epoch: "voximplant_epoch",
    done: "voximplant_done",
  },
  {
    name: "MCN Telecom",
    key: "mcn",
    parsed: "mcn_parsed",
    epoch: "mcn_epoch",
    done: "mcn_done",
  },
  {
    name: "Finenumbers",
    key: "finenumbers",
    parsed: "finenumbers_parsed",
    epoch: "finenumbers_epoch",
    done: "finenumbers_done",
  },
] as const;

export function parsedProviderNames(): readonly string[] {
  return SOURCES.map((source) => source.name);
}

function sourceOf(provider: string) {
  return SOURCES.find((source) => source.name === provider) ?? null;
}

function asCount(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 0;
}

export function parsedPassName(
  phase: string,
  epoch: number,
  provider: string,
): string | null {
  if (!Number.isSafeInteger(epoch) || epoch < 0) return null;
  if (phase === "free") return `mask:free:${epoch}`;
  if (phase === "purchased") return `mask:purchased:${epoch}`;
  if (phase !== "provider-free" && phase !== "provider-purchased") return null;
  if (!sourceOf(provider)) return null;
  const side = phase === "provider-free" ? "free" : "purchased";
  return `provider:${provider}:${side}:${epoch}`;
}

export type ParsedAlign =
  | { kind: "keep" }
  | { kind: "zero"; pass: string }
  | { kind: "free"; pass: string; afterId: string }
  | { kind: "purchased"; pass: string; afterId: string; purchasedOnly: boolean };

/**
 * Free side: an empty cursor writes zero. A cursor writes the free rows at or
 * before it. Purchased side, including a jump home: free rows already parsed
 * plus purchased rows at or before the cursor. A purchased-only scope counts
 * no free rows. The next entry writes the counters again.
 */
export function parsedAlignAction(input: {
  phase: string;
  epoch: number;
  provider: string;
  afterId: string;
  purchasedOnly: boolean;
  forceZero?: boolean;
}): ParsedAlign {
  const pass = parsedPassName(input.phase, input.epoch, input.provider);
  if (!pass) return { kind: "keep" };
  const purchased = input.phase === "purchased" || input.phase === "provider-purchased";
  if (purchased) {
    return {
      kind: "purchased",
      pass,
      afterId: input.forceZero ? "" : input.afterId,
      purchasedOnly: input.purchasedOnly,
    };
  }
  if (input.forceZero || input.afterId === "") return { kind: "zero", pass };
  return { kind: "free", pass, afterId: input.afterId };
}

function providerValue(provider: string): Prisma.Sql | null {
  switch (provider) {
    case "SipOut":
      return Prisma.sql`'SipOut'`;
    case "Runexis":
      return Prisma.sql`'Runexis'`;
    case "UIS":
      return Prisma.sql`'UIS'`;
    case "Aurora Telecom":
      return Prisma.sql`'Aurora Telecom'`;
    case "MTS Exolve":
      return Prisma.sql`'MTS Exolve'`;
    case "Voximplant":
      return Prisma.sql`'Voximplant'`;
    case "MCN Telecom":
      return Prisma.sql`'MCN Telecom'`;
    case "Finenumbers":
      return Prisma.sql`'Finenumbers'`;
    default:
      return null;
  }
}

function tableSql(table: "free_numbers" | "purchased_numbers"): Prisma.Sql {
  return table === "free_numbers"
    ? Prisma.sql`free_numbers`
    : Prisma.sql`purchased_numbers`;
}

function epochGuard(phase: string, epoch: number, provider: string): Prisma.Sql | null {
  if (phase === "free" || phase === "purchased") {
    return Prisma.sql`mask_epoch = ${epoch}`;
  }
  const source = sourceOf(provider);
  if (!source) return null;
  return Prisma.sql`${Prisma.raw(source.epoch)} = ${epoch}`;
}

function freeSql(pass: string, afterId: string, provider: string): Prisma.Sql | null {
  if (provider === "") {
    const columns: Prisma.Sql[] = [];
    for (const source of SOURCES) {
      const literal = providerValue(source.name);
      if (!literal) return null;
      columns.push(Prisma.sql`${Prisma.raw(source.parsed)} = COALESCE((
        SELECT n FROM counts WHERE provider = ${literal}
      ), 0)`);
    }
    return Prisma.sql`
      WITH counts AS (
        SELECT provider, (count(*) FILTER (WHERE id <= ${afterId}))::int AS n
        FROM free_numbers
        GROUP BY provider
      )
      UPDATE numbering_catalog_state
      SET ${Prisma.join(columns, ", ")}, parsed_pass = ${pass}
    `;
  }
  const source = sourceOf(provider);
  const literal = providerValue(provider);
  if (!source || !literal) return null;
  return Prisma.sql`
    UPDATE numbering_catalog_state
    SET ${Prisma.raw(source.parsed)} = COALESCE((
      SELECT count(*)::int
      FROM free_numbers
      WHERE provider = ${literal} AND id <= ${afterId}
    ), 0), parsed_pass = ${pass}
  `;
}

function purchasedValue(
  source: (typeof SOURCES)[number],
  literal: Prisma.Sql,
  afterId: string,
  provider: string,
  purchasedOnly: boolean,
): Prisma.Sql {
  const free = purchasedOnly
    ? null
    : provider === ""
      ? Prisma.sql`CASE WHEN ${Prisma.raw(source.epoch)} = ${Prisma.raw(source.done)}
          THEN COALESCE((SELECT n FROM free_counts WHERE provider = ${literal}), 0)
          ELSE 0 END`
      : Prisma.sql`COALESCE((
          SELECT count(*)::int FROM free_numbers WHERE provider = ${literal}
        ), 0)`;
  const bought =
    afterId === ""
      ? null
      : provider === ""
        ? Prisma.sql`COALESCE((SELECT n FROM purchased_counts WHERE provider = ${literal}), 0)`
        : Prisma.sql`COALESCE((
            SELECT count(*)::int FROM purchased_numbers
            WHERE provider = ${literal} AND id <= ${afterId}
          ), 0)`;
  if (free && bought) return Prisma.sql`${free} + ${bought}`;
  return free ?? bought ?? Prisma.sql`0`;
}

function purchasedSql(
  pass: string,
  afterId: string,
  provider: string,
  purchasedOnly: boolean,
): Prisma.Sql | null {
  const sources =
    provider === "" ? SOURCES : SOURCES.filter((item) => item.name === provider);
  if (provider !== "" && sources.length !== 1) return null;
  const columns: Prisma.Sql[] = [];
  for (const source of sources) {
    const literal = providerValue(source.name);
    if (!literal) return null;
    columns.push(
      Prisma.sql`${Prisma.raw(source.parsed)} = ${purchasedValue(source, literal, afterId, provider, purchasedOnly)}`,
    );
  }
  if (provider !== "") {
    return Prisma.sql`
      UPDATE numbering_catalog_state
      SET ${Prisma.join(columns, ", ")}, parsed_pass = ${pass}
    `;
  }
  const ctes: Prisma.Sql[] = [];
  if (!purchasedOnly) {
    ctes.push(Prisma.sql`free_counts AS (
      SELECT provider, count(*)::int AS n
      FROM free_numbers
      GROUP BY provider
    )`);
  }
  if (afterId !== "") {
    ctes.push(Prisma.sql`purchased_counts AS (
      SELECT provider, (count(*) FILTER (WHERE id <= ${afterId}))::int AS n
      FROM purchased_numbers
      GROUP BY provider
    )`);
  }
  const head =
    ctes.length > 0 ? Prisma.sql`WITH ${Prisma.join(ctes, ", ")}` : Prisma.empty;
  return Prisma.sql`
    ${head}
    UPDATE numbering_catalog_state
    SET ${Prisma.join(columns, ", ")}, parsed_pass = ${pass}
  `;
}

function zeroSql(pass: string, provider: string): Prisma.Sql | null {
  const one = provider === "" ? null : sourceOf(provider);
  if (provider !== "" && !one) return null;
  const columns = one
    ? [Prisma.sql`${Prisma.raw(one.parsed)} = 0`]
    : SOURCES.map((item) => Prisma.sql`${Prisma.raw(item.parsed)} = 0`);
  return Prisma.sql`
    UPDATE numbering_catalog_state
    SET ${Prisma.join(columns, ", ")}, parsed_pass = ${pass}
  `;
}

/** One statement before the batches. It does not take a numbering-source lease. */
export function parsedAlignSql(
  action: Exclude<ParsedAlign, { kind: "keep" }>,
  input: { phase: string; epoch: number; provider: string },
): Prisma.Sql | null {
  const guard = epochGuard(input.phase, input.epoch, input.provider);
  if (!guard) return null;
  const body =
    action.kind === "zero"
      ? zeroSql(action.pass, input.provider)
      : action.kind === "free"
        ? freeSql(action.pass, action.afterId, input.provider)
        : purchasedSql(action.pass, action.afterId, input.provider, action.purchasedOnly);
  if (!body) return null;
  return Prisma.sql`${body} WHERE id = 1 AND ${guard}`;
}

export type ParsedViewInput = {
  resplitEpoch: number;
  resplitDone: number;
  maskEpoch: number;
  maskDone: number;
  providers: readonly { name: string; epoch: number; done: number }[];
  cursorPhase: string;
  cursorAfter: string;
  cursorEpoch: number;
  cursorProvider: string;
  parsedPass: string;
};

export type ParsedView =
  | { kind: "stored" }
  | { kind: "zero" }
  | {
      kind: "count";
      table: "free_numbers" | "purchased_numbers";
      after: string;
      provider: string | null;
    };

function otherPhase(phase: string): string | null {
  if (phase === "free") return "purchased";
  if (phase === "purchased") return "free";
  if (phase === "provider-free") return "provider-purchased";
  if (phase === "provider-purchased") return "provider-free";
  return null;
}

/**
 * Stored counters are shown once the pass name includes the side.
 * The old name is counted from the cursor. A tariff pass shows zero.
 */
export function parsedView(input: ParsedViewInput): ParsedView {
  if (input.resplitEpoch > input.resplitDone) return { kind: "zero" };
  const maskOpen = input.maskEpoch > input.maskDone;
  const open = maskOpen
    ? null
    : (input.providers.find((row) => row.epoch > row.done) ?? null);
  const epoch = maskOpen ? input.maskEpoch : open?.epoch;
  const provider = maskOpen ? "" : (open?.name ?? null);
  const phases = maskOpen
    ? ["free", "purchased"]
    : ["provider-free", "provider-purchased"];
  if (epoch == null || provider == null) return { kind: "stored" };
  const owned =
    phases.includes(input.cursorPhase) &&
    input.cursorEpoch === epoch &&
    input.cursorProvider === provider;
  if (!owned) return { kind: "stored" };
  const expected = parsedPassName(
    input.cursorPhase,
    input.cursorEpoch,
    input.cursorProvider,
  );
  if (!expected || input.parsedPass === expected) return { kind: "stored" };
  const paired = otherPhase(input.cursorPhase);
  const other = paired ? parsedPassName(paired, epoch, provider) : null;
  if (other && input.parsedPass === other) return { kind: "stored" };
  if (input.cursorAfter === "") return { kind: "zero" };
  const purchased =
    input.cursorPhase === "purchased" || input.cursorPhase === "provider-purchased";
  return {
    kind: "count",
    table: purchased ? "purchased_numbers" : "free_numbers",
    after: input.cursorAfter,
    provider: provider === "" ? null : provider,
  };
}

function snapshotCopy(snapshot: ParsedSnapshot): ParsedSnapshot {
  const providers = {} as ParsedSnapshot["providers"];
  for (const source of SOURCES) {
    providers[source.key] = { ...snapshot.providers[source.key] };
  }
  return { maskEpoch: snapshot.maskEpoch, maskDone: snapshot.maskDone, providers };
}

async function readCounts(
  table: "free_numbers" | "purchased_numbers",
  after: string,
  provider: string | null,
): Promise<Partial<Record<ProviderKey, number>>> {
  const relation = tableSql(table);
  if (provider == null) {
    const rows = await prisma.$queryRaw<{ provider: string; n: number }[]>`
      SELECT provider, count(*)::int AS n
      FROM ${relation}
      WHERE id <= ${after}
      GROUP BY provider
    `;
    const counts: Partial<Record<ProviderKey, number>> = {};
    for (const row of rows) {
      const source = sourceOf(row.provider);
      if (source) counts[source.key] = asCount(row.n);
    }
    return counts;
  }
  const literal = providerValue(provider);
  const source = sourceOf(provider);
  if (!literal || !source) return {};
  const rows = await prisma.$queryRaw<{ n: number }[]>`
    SELECT count(*)::int AS n
    FROM ${relation}
    WHERE provider = ${literal} AND id <= ${after}
  `;
  return { [source.key]: asCount(rows[0]?.n) };
}

/** Replaces the open counters when the stored pass name has no side. */
export async function applyParsedView(
  snapshot: ParsedSnapshot,
  input: {
    resplitEpoch: number;
    resplitDone: number;
    cursorPhase: string;
    cursorAfter: string;
    cursorEpoch: number;
    cursorProvider: string;
    parsedPass: string;
  },
): Promise<ParsedSnapshot> {
  const view = parsedView({
    ...input,
    maskEpoch: snapshot.maskEpoch,
    maskDone: snapshot.maskDone,
    providers: SOURCES.map((source) => ({
      name: source.name,
      epoch: snapshot.providers[source.key].epoch,
      done: snapshot.providers[source.key].done,
    })),
  });
  if (view.kind === "stored") return snapshot;
  const next = snapshotCopy(snapshot);
  if (view.kind === "zero") {
    for (const source of SOURCES) next.providers[source.key].parsed = 0;
    return next;
  }
  const counts = await readCounts(view.table, view.after, view.provider);
  if (view.provider == null) {
    for (const source of SOURCES) {
      next.providers[source.key].parsed = counts[source.key] ?? 0;
    }
    return next;
  }
  const source = sourceOf(view.provider);
  if (!source) return next;
  next.providers[source.key].parsed = counts[source.key] ?? 0;
  return next;
}

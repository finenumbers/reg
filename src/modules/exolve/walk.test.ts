import { describe, expect, it } from "vitest";
import { DUPLICATE_NUMBER } from "@/modules/exolve/parse";
import {
  FREE_OFFSET_MAX,
  FREE_LIMIT,
  nextFreeOffset,
  purchasedBody,
  freeBody,
} from "@/modules/exolve/url";
import {
  CANCELLED,
  FREE_OFFSET_TOO_FAR,
  PURCHASED_CHANGED,
  SUM_MISMATCH,
  runExolveFreeWalk,
  runExolvePurchasedWalk,
  type Directory,
  type ExolveFreeRow,
  type ExolveWalkDeps,
  type PurchasedFilter,
} from "@/modules/exolve/walk";

const directory: Directory = {
  types: [
    { typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] },
    { typeId: 1106, typeName: "KDU", categories: [{ categoryId: 10002 }] },
  ],
  regions: [
    { regionId: 10084, parentRegionId: null },
    { regionId: 10230, parentRegionId: 10084 },
  ],
};

function did(index: number): string {
  return `79${String(index).padStart(9, "0")}`;
}

function keyOf(filter: PurchasedFilter): string {
  if (filter.kind === "all") return "all";
  if (filter.kind === "type") return `type:${filter.typeName}`;
  if (filter.kind === "category")
    return `category:${filter.typeName}:${filter.categoryId}`;
  return `region:${filter.typeName}:${filter.categoryId}:${filter.regionId}`;
}

type Page = { total: number; rows: string[] };

function harness(input: {
  purchased: (filter: PurchasedFilter, offset: number) => Page | { error: string };
  recount?: () => number;
  directory?: Directory;
  free?: (
    cell: { typeId: number; regionId: number; categoryId: number },
    offset: number,
    randomMode: "false" | "omit",
  ) => ExolveFreeRow[];
  freeOffsetMax?: number;
}): {
  deps: ExolveWalkDeps;
  bought: string[];
  prices: Map<string, string>;
  purchasedKeys: string[];
  purchasedOffsets: number[];
  regionCalls: string[];
  freeCalls: {
    typeId: number;
    regionId: number;
    categoryId: number;
    offset: number;
    randomMode: "false" | "omit";
  }[];
  dropped: { count: number };
  recounts: { count: number };
} {
  const bought: string[] = [];
  const boughtSet = new Set<string>();
  const prices = new Map<string, string>();
  const purchasedKeys: string[] = [];
  const purchasedOffsets: number[] = [];
  const regionCalls: string[] = [];
  const freeCalls: {
    typeId: number;
    regionId: number;
    categoryId: number;
    offset: number;
    randomMode: "false" | "omit";
  }[] = [];
  const dropped = { count: 0 };
  const recounts = { count: 0 };
  const deps: ExolveWalkDeps = {
    beat: async () => "run",
    purchased: async (filter, offset) => {
      purchasedKeys.push(keyOf(filter));
      purchasedOffsets.push(offset);
      if (filter.kind === "region") regionCalls.push(`${filter.regionId}`);
      const page = input.purchased(filter, offset);
      if ("error" in page) return { ok: false, error: page.error };
      return {
        ok: true,
        total: page.total,
        rows: page.rows.map((e164) => ({
          e164,
          incomingPurchase: "",
          incomingPeriod: "",
        })),
      };
    },
    recount: async () => {
      recounts.count += 1;
      return { ok: true, total: input.recount?.() ?? 0 };
    },
    directory: async () => ({ ok: true, directory: input.directory ?? directory }),
    free: async (cell, offset, randomMode) => {
      freeCalls.push({
        typeId: cell.typeId,
        regionId: cell.regionId,
        categoryId: cell.categoryId,
        offset,
        randomMode,
      });
      const rows = input.free?.(cell, offset, randomMode) ?? [];
      return { ok: true, rows };
    },
    stagePurchased: async (rows) => {
      const seen = new Set<string>();
      for (const row of rows) {
        if (seen.has(row.e164) || boughtSet.has(row.e164)) throw new Error(DUPLICATE_NUMBER);
        seen.add(row.e164);
      }
      for (const row of rows) {
        boughtSet.add(row.e164);
        bought.push(row.e164);
      }
    },
    dropPurchased: async () => {
      dropped.count += 1;
      bought.length = 0;
      boughtSet.clear();
    },
    stageFree: async (rows) => {
      let inserted = 0;
      let skipped = 0;
      for (const row of rows) {
        if (prices.has(row.e164)) skipped += 1;
        else {
          prices.set(row.e164, row.incomingPurchase);
          inserted += 1;
        }
      }
      return { inserted, skipped };
    },
    freeOffsetMax: input.freeOffsetMax,
  };
  return {
    deps,
    bought,
    prices,
    purchasedKeys,
    purchasedOffsets,
    regionCalls,
    freeCalls,
    dropped,
    recounts,
  };
}

describe("Exolve walk", () => {
  it("grows the purchased offset by the rows received and then reads every free cell", async () => {
    const run = harness({
      purchased: (filter, offset) => {
        if (filter.kind !== "all") throw new Error(keyOf(filter));
        if (offset === 0) return { total: 3, rows: [did(1), did(2)] };
        if (offset === 2) return { total: 3, rows: [did(3)] };
        throw new Error(String(offset));
      },
      recount: () => 3,
      free: () => [],
    });
    const purchased = await runExolvePurchasedWalk(run.deps);
    expect(purchased).toEqual({ ok: true, inserted: 3 });
    expect(run.purchasedOffsets).toEqual([0, 2]);
    expect(run.dropped.count).toBe(0);
    expect(run.recounts.count).toBe(1);
    expect(run.freeCalls).toHaveLength(0);
    expect(run.bought).toEqual([did(1), did(2), did(3)]);
    const free = await runExolveFreeWalk(run.deps);
    expect(free).toEqual({ ok: true, inserted: 0 });
    expect(run.freeCalls.slice(0, 2).map((call) => call.randomMode)).toEqual([
      "false",
      "omit",
    ]);
    expect(
      run.freeCalls.some((call) => call.typeId === 1104 && call.regionId === 10084),
    ).toBe(true);
    expect(
      run.freeCalls.some((call) => call.typeId === 1106 && call.regionId === 10084),
    ).toBe(true);
    expect(run.freeCalls.some((call) => call.typeId === 1105)).toBe(true);
    expect(run.prices.size).toBe(0);
    expect(run.bought).toEqual([did(1), did(2), did(3)]);
  });

  it("treats a zero total as a complete empty list and does not split", async () => {
    const run = harness({
      purchased: (_filter, offset) => {
        if (offset !== 0) throw new Error(String(offset));
        return { total: 0, rows: [] };
      },
      recount: () => 0,
    });
    const purchased = await runExolvePurchasedWalk(run.deps);
    expect(purchased.ok).toBe(true);
    expect(run.purchasedKeys).toEqual(["all"]);
    expect(run.dropped.count).toBe(0);
    expect(run.freeCalls).toHaveLength(0);
    const free = await runExolveFreeWalk(run.deps);
    expect(free.ok).toBe(true);
    expect(run.freeCalls).toHaveLength(17);
  });

  it("does not open the directory when the purchased list fails", async () => {
    let directories = 0;
    const run = harness({
      purchased: () => ({ error: "Площадка не ответила." }),
    });
    run.deps.directory = async () => {
      directories += 1;
      return { ok: true, directory };
    };
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result.ok).toBe(false);
    expect(directories).toBe(0);
    expect(run.freeCalls).toHaveLength(0);
  });

  it("re-reads by type after an empty page and checks the recount", async () => {
    const run = harness({
      purchased: (filter, offset) => {
        if (filter.kind === "all") {
          if (offset === 0) return { total: 2, rows: [did(1)] };
          return { total: 2, rows: [] };
        }
        if (filter.kind === "type" && filter.typeName === "DEF") {
          return { total: 2, rows: [did(1), did(2)] };
        }
        if (filter.kind === "type" && filter.typeName === "KDU")
          return { total: 0, rows: [] };
        throw new Error(keyOf(filter));
      },
      recount: () => 2,
    });
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result).toEqual({ ok: true, inserted: 2 });
    expect(run.dropped.count).toBe(1);
    expect(run.bought).toEqual([did(1), did(2)]);
    expect(run.regionCalls).toEqual([]);
    expect(run.freeCalls).toHaveLength(0);
  });

  it("does not read leaves when the region sum is below the parent", async () => {
    const run = harness({
      purchased: (filter, offset) => {
        if (filter.kind === "all") {
          if (offset === 0) return { total: 2, rows: [did(1)] };
          return { total: 2, rows: [] };
        }
        if (filter.kind === "type") {
          if (filter.typeName === "KDU") return { total: 0, rows: [] };
          if (offset === 0) return { total: 2, rows: [] };
        }
        if (filter.kind === "category") {
          if (offset === 0) return { total: 2, rows: [] };
        }
        if (filter.kind === "region") return { total: 0, rows: [] };
        throw new Error(keyOf(filter));
      },
    });
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result).toEqual({ ok: false, reason: "error", error: SUM_MISMATCH });
    expect(run.regionCalls).toEqual(["10084", "10230"]);
    expect(run.freeCalls).toHaveLength(0);
  });

  it("keeps only the leaf rows when every region sums above the parent", async () => {
    const run = harness({
      directory: {
        types: [{ typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] }],
        regions: directory.regions,
      },
      purchased: (filter) => {
        if (filter.kind === "all") return { total: 1, rows: [] };
        if (filter.kind === "type") return { total: 1, rows: [] };
        if (filter.kind === "category") return { total: 1, rows: [] };
        if (filter.kind === "region" && filter.regionId === 10084) {
          return { total: 1, rows: [did(1)] };
        }
        if (filter.kind === "region" && filter.regionId === 10230) {
          return { total: 1, rows: [did(2)] };
        }
        throw new Error(keyOf(filter));
      },
      recount: () => 1,
    });
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result).toEqual({ ok: true, inserted: 1 });
    expect(run.bought).toEqual([did(2)]);
    expect(run.regionCalls.filter((id) => id === "10084")).toHaveLength(1);
    expect(run.regionCalls.filter((id) => id === "10230")).toHaveLength(2);
  });

  it("asks KDU for Russia only", async () => {
    const run = harness({
      directory: {
        types: [{ typeId: 1106, typeName: "KDU", categories: [{ categoryId: 10002 }] }],
        regions: directory.regions,
      },
      purchased: (filter) => {
        if (filter.kind === "all") return { total: 1, rows: [] };
        if (filter.kind === "type") return { total: 1, rows: [] };
        if (filter.kind === "category") return { total: 1, rows: [] };
        if (filter.kind === "region" && filter.regionId === 10084) {
          return { total: 1, rows: [did(8)] };
        }
        throw new Error(keyOf(filter));
      },
      recount: () => 1,
    });
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result.ok).toBe(true);
    expect(run.regionCalls).toEqual(["10084"]);
    expect(run.bought).toEqual([did(8)]);
  });

  it("fails the walk when the same purchased number appears in two types", async () => {
    const run = harness({
      purchased: (filter) => {
        if (filter.kind === "all") return { total: 2, rows: [] };
        if (filter.kind === "type") return { total: 1, rows: [did(1)] };
        throw new Error(keyOf(filter));
      },
    });
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result).toEqual({ ok: false, reason: "error", error: DUPLICATE_NUMBER });
    expect(run.freeCalls).toHaveLength(0);
  });

  it("stops when the recount total moved and does not stage those rows", async () => {
    const run = harness({
      purchased: () => ({ total: 1, rows: [did(1)] }),
      recount: () => 2,
    });
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result).toEqual({ ok: false, reason: "error", error: PURCHASED_CHANGED });
    expect(run.recounts.count).toBe(1);
    expect(run.freeCalls).toHaveLength(0);
    expect(run.bought).toEqual([did(1)]);
  });

  it("continues a short free page, retries one empty page, and keeps the first price", async () => {
    const run = harness({
      purchased: () => ({ total: 0, rows: [] }),
      directory: {
        types: [
          { typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] },
          { typeId: 1105, typeName: "ABC", categories: [{ categoryId: 10001 }] },
          { typeId: 1106, typeName: "KDU", categories: [{ categoryId: 10002 }] },
        ],
        regions: [
          { regionId: 10084, parentRegionId: null },
          { regionId: 10230, parentRegionId: 10084 },
        ],
      },
      free: (cell, offset) => {
        if (offset > 0) return [];
        return [
          {
            e164: did(1),
            incomingPurchase: cell.regionId === 10084 ? "100" : "999",
            incomingPeriod: "7",
          },
        ];
      },
    });
    const result = await runExolveFreeWalk(run.deps);
    expect(result).toEqual({ ok: true, inserted: 1 });
    expect(run.purchasedKeys).toEqual([]);
    expect(run.freeCalls[0]).toMatchObject({
      typeId: 1104,
      regionId: 10230,
      offset: 0,
      randomMode: "false",
    });
    expect(run.freeCalls.filter((call) => call.randomMode === "omit")).toHaveLength(0);
    expect(run.prices.get(did(1))).toBe("100");
    const defRussia = run.freeCalls.filter(
      (call) => call.typeId === 1104 && call.regionId === 10084,
    );
    expect(defRussia.map((call) => call.offset)).toEqual([0, 1, 1]);
  });

  it("omits random only after an empty false probe and does not stage that probe", async () => {
    let probes = 0;
    const run = harness({
      purchased: () => ({ total: 0, rows: [] }),
      directory: {
        types: [
          { typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] },
          { typeId: 1105, typeName: "ABC", categories: [{ categoryId: 10001 }] },
          { typeId: 1106, typeName: "KDU", categories: [{ categoryId: 10002 }] },
        ],
        regions: [
          { regionId: 10084, parentRegionId: null },
          { regionId: 10230, parentRegionId: 10084 },
        ],
      },
      free: (cell, offset, mode) => {
        if (
          probes < 2 &&
          cell.typeId === 1104 &&
          cell.categoryId === 10000 &&
          cell.regionId === 10230 &&
          offset === 0
        ) {
          probes += 1;
          if (mode === "false") return [];
          return [{ e164: did(9), incomingPurchase: "9", incomingPeriod: "" }];
        }
        if (offset > 0) return [];
        return [{ e164: did(1), incomingPurchase: "5", incomingPeriod: "" }];
      },
    });
    const result = await runExolveFreeWalk(run.deps);
    expect(result).toEqual({ ok: true, inserted: 1 });
    expect(run.purchasedKeys).toEqual([]);
    expect(run.freeCalls[0]?.randomMode).toBe("false");
    expect(run.freeCalls[1]?.randomMode).toBe("omit");
    expect(run.freeCalls.slice(2).every((call) => call.randomMode === "omit")).toBe(true);
    expect(run.prices.has(did(9))).toBe(false);
    expect(run.prices.get(did(1))).toBe("5");
  });

  it("fails a repeated number inside one free cell", async () => {
    const run = harness({
      purchased: () => ({ total: 0, rows: [] }),
      directory: {
        types: [{ typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] }],
        regions: [{ regionId: 10084, parentRegionId: null }],
      },
      free: (_cell, offset) => {
        if (offset === 0) {
          return Array.from({ length: FREE_LIMIT }, (_, index) => ({
            e164: did(index + 1),
            incomingPurchase: "",
            incomingPeriod: "",
          }));
        }
        return [{ e164: did(1), incomingPurchase: "", incomingPeriod: "" }];
      },
    });
    const result = await runExolveFreeWalk(run.deps);
    expect(result).toEqual({ ok: false, reason: "error", error: DUPLICATE_NUMBER });
    expect(run.purchasedKeys).toEqual([]);
  });

  it("stops a free cell that would pass the offset ceiling", async () => {
    let serial = 0;
    const run = harness({
      purchased: () => ({ total: 0, rows: [] }),
      directory: {
        types: [{ typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] }],
        regions: [{ regionId: 10084, parentRegionId: null }],
      },
      freeOffsetMax: 20,
      free: () =>
        Array.from({ length: 10 }, () => {
          serial += 1;
          return { e164: did(serial), incomingPurchase: "", incomingPeriod: "" };
        }),
    });
    const result = await runExolveFreeWalk(run.deps);
    expect(result).toEqual({ ok: false, reason: "error", error: FREE_OFFSET_TOO_FAR });
    expect(run.freeCalls.map((call) => call.offset)).toEqual([0, 10, 20]);
  });

  it("does not call GetFree for a type the handbook does not list", async () => {
    const lines: string[] = [];
    const run = harness({
      purchased: () => ({ total: 0, rows: [] }),
      directory: {
        types: [
          { typeId: 1104, typeName: "DEF", categories: [{ categoryId: 10000 }] },
          { typeId: 1107, typeName: "CEN", categories: [{ categoryId: 10003 }] },
        ],
        regions: [{ regionId: 10084, parentRegionId: null }],
      },
      free: () => [],
    });
    run.deps.log = async (line) => {
      lines.push(line);
    };
    const result = await runExolveFreeWalk(run.deps);
    expect(result).toEqual({ ok: true, inserted: 0 });
    expect(run.freeCalls.some((call) => call.typeId === 1107)).toBe(false);
    expect(run.freeCalls.some((call) => call.typeId === 1104)).toBe(true);
    expect(lines.filter((line) => line === "free type=1107 skipped")).toEqual([
      "free type=1107 skipped",
    ]);
  });

  it("does not publish when the directory has no free cells", async () => {
    const run = harness({
      purchased: () => ({ total: 0, rows: [] }),
      directory: { types: [], regions: [] },
    });
    const result = await runExolveFreeWalk(run.deps);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error).toContain("нет ячеек");
    expect(run.purchasedKeys).toEqual([]);
    expect(run.freeCalls).toHaveLength(0);
  });

  it("returns a cancel without reading the next page", async () => {
    let beats = 0;
    const run = harness({
      purchased: () => ({ total: 5, rows: [did(1)] }),
    });
    run.deps.beat = async () => {
      beats += 1;
      return beats > 2 ? "cancel" : "run";
    };
    const result = await runExolvePurchasedWalk(run.deps);
    expect(result).toEqual({ ok: false, reason: "cancelled", error: CANCELLED });
  });
});

describe("Exolve request bodies", () => {
  it("sends only limit and offset for the unfiltered purchased list", () => {
    expect(purchasedBody({ kind: "all" }, 0)).toEqual({ limit: 1000, offset: 0 });
    const layered = purchasedBody(
      { kind: "region", typeName: "DEF", categoryId: 10000, regionId: 10230 },
      1000,
    );
    expect(layered).toEqual({
      limit: 1000,
      offset: 1000,
      type_name: "DEF",
      category_id: 10000,
      region_id: 10230,
    });
    expect(layered && "application_uuid" in layered).toBe(false);
    expect(purchasedBody({ kind: "all" }, 300_000)).toEqual({
      limit: 1000,
      offset: 300_000,
    });
  });

  it("asks GetFree for one cell in order, without a mask", () => {
    const body = freeBody({ typeId: 1104, categoryId: 10000, regionId: 10230 }, 10);
    expect(body).toEqual({
      type_id: 1104,
      region_id: 10230,
      category_id: 10000,
      random: false,
      limit: 500,
      offset: 10,
    });
    expect(body && "mask" in body).toBe(false);
    const omitted = freeBody(
      { typeId: 1104, categoryId: 10000, regionId: 10230 },
      0,
      "omit",
    );
    expect(omitted && "random" in omitted).toBe(false);
    expect(omitted?.limit).toBe(500);
    expect(nextFreeOffset(FREE_OFFSET_MAX, 10)).toBeNull();
    expect(nextFreeOffset(FREE_OFFSET_MAX - 10, 10)).toBe(FREE_OFFSET_MAX);
  });
});

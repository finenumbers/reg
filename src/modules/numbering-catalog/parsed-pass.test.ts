import { Prisma } from "@/generated/prisma/client";
import { describe, expect, it } from "vitest";
import {
  parsedAlignAction,
  parsedAlignSql,
  parsedPassName,
  parsedView,
  type ParsedViewInput,
} from "@/modules/numbering-catalog/parsed-pass";

function sqlValues(sql: Prisma.Sql): unknown[] {
  const found: unknown[] = [];
  for (const value of sql.values) {
    if (value instanceof Prisma.Sql) found.push(...sqlValues(value));
    else found.push(value);
  }
  return found;
}

function flattenSql(sql: Prisma.Sql): string {
  const text: string[] = [];
  for (let i = 0; i < sql.strings.length; i++) {
    text.push(sql.strings[i] ?? "");
    const value = sql.values[i];
    if (value instanceof Prisma.Sql) text.push(flattenSql(value));
    else if (i < sql.values.length) text.push("?");
  }
  return text.join("");
}

function align(over: Partial<Parameters<typeof parsedAlignAction>[0]> = {}) {
  return parsedAlignAction({
    phase: "free",
    epoch: 4,
    provider: "",
    afterId: "row-9",
    purchasedOnly: false,
    ...over,
  });
}

function view(over: Partial<ParsedViewInput> = {}): ParsedViewInput {
  return {
    resplitEpoch: 1,
    resplitDone: 1,
    maskEpoch: 4,
    maskDone: 3,
    providers: [
      { name: "SipOut", epoch: 1, done: 1 },
      { name: "MCN Telecom", epoch: 2, done: 2 },
    ],
    cursorPhase: "free",
    cursorAfter: "row-9",
    cursorEpoch: 4,
    cursorProvider: "",
    parsedPass: "mask:4",
    ...over,
  };
}

describe("parsed pass", () => {
  it("names a mask side and a provider side separately", () => {
    expect(parsedPassName("free", 4, "")).toBe("mask:free:4");
    expect(parsedPassName("purchased", 4, "")).toBe("mask:purchased:4");
    expect(parsedPassName("provider-free", 2, "MCN Telecom")).toBe(
      "provider:MCN Telecom:free:2",
    );
    expect(parsedPassName("provider-purchased", 2, "MCN Telecom")).toBe(
      "provider:MCN Telecom:purchased:2",
    );
    expect(parsedPassName("resplit-free", 4, "")).toBeNull();
    expect(parsedPassName("provider-free", 2, "Other")).toBeNull();
  });

  it("sets the free side from the cursor and zeros an empty cursor", () => {
    expect(align()).toEqual({ kind: "free", pass: "mask:free:4", afterId: "row-9" });
    expect(align({ afterId: "" })).toEqual({ kind: "zero", pass: "mask:free:4" });
    expect(align({ forceZero: true })).toEqual({ kind: "zero", pass: "mask:free:4" });
  });

  it("rebuilds the purchased side from free rows plus the purchased cursor", () => {
    expect(align({ phase: "purchased", afterId: "" })).toEqual({
      kind: "purchased",
      pass: "mask:purchased:4",
      afterId: "",
      purchasedOnly: false,
    });
    expect(align({ phase: "purchased", afterId: "row-2" })).toEqual({
      kind: "purchased",
      pass: "mask:purchased:4",
      afterId: "row-2",
      purchasedOnly: false,
    });
    expect(
      align({
        phase: "provider-purchased",
        epoch: 2,
        provider: "MCN Telecom",
        afterId: "",
        purchasedOnly: true,
      }),
    ).toEqual({
      kind: "purchased",
      pass: "provider:MCN Telecom:purchased:2",
      afterId: "",
      purchasedOnly: true,
    });
    expect(align({ phase: "purchased", afterId: "row-2", forceZero: true })).toEqual({
      kind: "purchased",
      pass: "mask:purchased:4",
      afterId: "",
      purchasedOnly: false,
    });
  });

  it("counts the open mask from the cursor while the pass name is old", () => {
    expect(parsedView(view())).toEqual({
      kind: "count",
      table: "free_numbers",
      after: "row-9",
      provider: null,
    });
    expect(parsedView(view({ parsedPass: "mask:free:4" }))).toEqual({ kind: "stored" });
    expect(parsedView(view({ cursorAfter: "" }))).toEqual({ kind: "zero" });
    expect(parsedView(view({ resplitEpoch: 5, resplitDone: 4 }))).toEqual({
      kind: "zero",
    });
    expect(
      parsedView(
        view({
          maskEpoch: 4,
          maskDone: 4,
          providers: [{ name: "MCN Telecom", epoch: 8, done: 7 }],
          cursorPhase: "provider-free",
          cursorEpoch: 8,
          cursorProvider: "MCN Telecom",
          parsedPass: "provider:MCN Telecom:8",
        }),
      ),
    ).toEqual({
      kind: "count",
      table: "free_numbers",
      after: "row-9",
      provider: "MCN Telecom",
    });
  });

  it("writes the free baseline once per provider and does not require the old pass", () => {
    const free = parsedAlignSql(
      { kind: "free", pass: "mask:free:4", afterId: "row-9" },
      { phase: "free", epoch: 4, provider: "" },
    );
    expect(free).not.toBeNull();
    if (!free) return;
    const text = flattenSql(free);
    expect(text).toContain("id <=");
    expect(text).toContain("FILTER");
    expect(text).toContain("GROUP BY provider");
    expect(text).toContain("sipout_parsed");
    expect(text).toContain("finenumbers_parsed");
    expect(text).not.toContain("free_numbers_provider");
    expect(text).not.toContain("AND parsed_pass");
    expect(sqlValues(free)).toContain("row-9");
    expect(sqlValues(free)).toContain("mask:free:4");

    const one = parsedAlignSql(
      { kind: "free", pass: "provider:MCN Telecom:free:2", afterId: "row-9" },
      { phase: "provider-free", epoch: 2, provider: "MCN Telecom" },
    );
    expect(one).not.toBeNull();
    if (!one) return;
    const oneText = flattenSql(one);
    expect(oneText).toContain("free_numbers");
    expect(oneText).toContain("mcn_parsed");
    expect(oneText).toContain("mcn_epoch");
    expect(oneText).toContain("id <=");
    expect(oneText).not.toContain("sipout_parsed");
    expect(oneText).not.toContain("GROUP BY provider");
    expect(oneText).not.toContain("AND parsed_pass");
  });

  it("rebuilds purchased counters without wiping a settled free side", () => {
    const bought = parsedAlignSql(
      {
        kind: "purchased",
        pass: "mask:purchased:4",
        afterId: "row-2",
        purchasedOnly: false,
      },
      { phase: "purchased", epoch: 4, provider: "" },
    );
    expect(bought).not.toBeNull();
    if (!bought) return;
    const text = flattenSql(bought);
    expect(text).toContain("free_numbers");
    expect(text).toContain("purchased_numbers");
    expect(text).toContain("sipout_epoch = sipout_done");
    expect(text).toContain("finenumbers_epoch = finenumbers_done");
    expect(text).toContain("id <=");
    expect(text).toContain("aurora_parsed");
    expect(text).not.toContain("AND parsed_pass");

    const only = parsedAlignSql(
      {
        kind: "purchased",
        pass: "provider:MCN Telecom:purchased:2",
        afterId: "row-4",
        purchasedOnly: true,
      },
      { phase: "provider-purchased", epoch: 2, provider: "MCN Telecom" },
    );
    expect(only).not.toBeNull();
    if (!only) return;
    const onlyText = flattenSql(only);
    expect(onlyText).toContain("purchased_numbers");
    expect(onlyText).toContain("id <=");
    expect(onlyText).toContain("mcn_parsed");
    expect(onlyText).not.toContain("free_numbers");
    expect(onlyText).not.toContain("sipout_parsed");

    const empty = parsedAlignSql(
      {
        kind: "purchased",
        pass: "provider:MCN Telecom:purchased:2",
        afterId: "",
        purchasedOnly: true,
      },
      { phase: "provider-purchased", epoch: 2, provider: "MCN Telecom" },
    );
    expect(empty).not.toBeNull();
    if (!empty) return;
    const emptyText = flattenSql(empty);
    expect(emptyText).toContain("mcn_parsed = 0");
    expect(emptyText).not.toContain("free_numbers");
    expect(emptyText).not.toContain("purchased_numbers");
    expect(emptyText).not.toContain("id <=");
  });
});

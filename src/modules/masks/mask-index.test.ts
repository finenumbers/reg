import { describe, expect, it } from "vitest";
import {
  buildMaskIndex,
  canonicalTelephone,
  indexAgrees,
  maskFitProbes,
} from "@/modules/masks/mask-index";
import {
  maskFits,
  matchNumberMask,
  type MaskCandidate,
} from "@/modules/masks/match";
import { FREE_CALL_DIRECTION, MOBILE_RF_DIRECTION } from "@/modules/rtu/columns";

const LETTERS = ["A", "B", "C", "D", "X", "Y", "Z"] as const;

function partitions(length: number): number[][] {
  const out: number[][] = [];
  const current = new Array<number>(length);
  const walk = (index: number, classes: number) => {
    if (index === length) {
      out.push(current.slice());
      return;
    }
    for (let id = 0; id < classes; id += 1) {
      current[index] = id;
      walk(index + 1, classes);
    }
    current[index] = classes;
    walk(index + 1, classes + 1);
  };
  if (length === 0) return [[]];
  walk(0, 0);
  return out;
}

/** One category, every literal subset and every letter partition. Digits are not all zero. */
function basis(length: number, category: string): MaskCandidate[] {
  const rows: MaskCandidate[] = [];
  const limit = 1 << length;
  let sortIndex = 0;
  for (let bits = 0; bits < limit; bits += 1) {
    const open: number[] = [];
    for (let i = 0; i < length; i += 1) {
      if ((bits & (1 << i)) === 0) open.push(i);
    }
    for (const partition of partitions(open.length)) {
      const chars = new Array<string>(length);
      for (let i = 0; i < length; i += 1) {
        if ((bits & (1 << i)) !== 0) chars[i] = String((i % 9) + 1);
      }
      open.forEach((position, index) => {
        chars[position] = LETTERS[partition[index] ?? 0] ?? "A";
      });
      rows.push({
        sortIndex,
        digitLength: length,
        category,
        abc: null,
        mask: chars.join(""),
        maskType: sortIndex % 5 === 0 ? "Тип" : null,
        purchase: sortIndex % 7 === 0 ? "10" : null,
        premium: sortIndex % 11 === 0 ? "3" : null,
      });
      sortIndex += 1;
    }
  }
  return rows;
}

function agrees(rows: readonly MaskCandidate[]): void {
  const index = buildMaskIndex(rows);
  expect(indexAgrees(index, rows, 0, rows.length)).toBe(true);
  const zeros = { city: "Город", cityAlert: false, abc: "", telephone: "0000000" };
  const ones = { city: "Город", cityAlert: false, abc: "", telephone: "1111111" };
  expect(index.lookup(zeros)).toEqual(matchNumberMask(zeros, rows));
  expect(index.lookup(ones)).toEqual(matchNumberMask(ones, rows));
}

describe("mask index", () => {
  it("matches the full scan on a complete 7-digit city catalog", () => {
    const rows = basis(7, "Городской");
    expect(rows.length).toBe(4140);
    agrees(rows);
  });

  it("keeps a literal mask ahead of a letter mask, a hyphen, and a closer ABC", () => {
    const rows: MaskCandidate[] = [
      {
        sortIndex: 1,
        digitLength: 7,
        category: "Городской",
        abc: null,
        mask: "AAAAAAA",
        maskType: "Буквы",
        purchase: "1",
        premium: null,
      },
      {
        sortIndex: 2,
        digitLength: 7,
        category: "Городской",
        abc: null,
        mask: "111111X",
        maskType: "Цифры",
        purchase: "9",
        premium: "4",
      },
      {
        sortIndex: 3,
        digitLength: 7,
        category: "Городской",
        abc: null,
        mask: "111-111-X",
        maskType: "Дефис",
        purchase: null,
        premium: null,
      },
      {
        sortIndex: 4,
        digitLength: 7,
        category: "Городской",
        abc: "495",
        mask: "AAAAAAA",
        maskType: "ABC",
        purchase: "2",
        premium: null,
      },
      {
        sortIndex: 5,
        digitLength: 7,
        category: "Мобильный",
        abc: null,
        mask: "XYZZZZZ",
        maskType: "Моб",
        purchase: null,
        premium: "8",
      },
      {
        sortIndex: 6,
        digitLength: 7,
        category: "Бесплатный вызов",
        abc: null,
        mask: "XXXXXXX",
        maskType: "800",
        purchase: null,
        premium: null,
      },
    ];
    const index = buildMaskIndex(rows);
    const literal = {
      city: "Орск",
      cityAlert: false,
      abc: "",
      telephone: "1111115",
    };
    expect(index.lookup(literal)).toEqual(matchNumberMask(literal, rows));
    expect(index.lookup(literal)?.maskType).toBe("Цифры");
    const letterDigit = {
      city: "Орск",
      cityAlert: false,
      abc: "",
      telephone: "1111111",
    };
    expect(maskFits("111111X", "1111111")).toBe(true);
    expect(index.lookup(letterDigit)).toEqual(matchNumberMask(letterDigit, rows));
    const abc = {
      city: "Орск",
      cityAlert: false,
      abc: "495",
      telephone: "2222222",
    };
    expect(index.lookup(abc)).toEqual(matchNumberMask(abc, rows));
    expect(index.lookup(abc)?.maskType).toBe("ABC");
    const mobile = {
      city: MOBILE_RF_DIRECTION,
      cityAlert: false,
      abc: "",
      telephone: "1255555",
    };
    expect(index.lookup(mobile)).toEqual(matchNumberMask(mobile, rows));
    const free = {
      city: FREE_CALL_DIRECTION,
      cityAlert: false,
      abc: "",
      telephone: "3333333",
    };
    expect(index.lookup(free)?.maskType).toBe("800");
    const blocked = { city: "Орск", cityAlert: true, abc: "", telephone: "1111115" };
    expect(index.lookup(blocked)).toBeNull();
    expect(canonicalTelephone("111-111-X")).toBe("1111111");
    const probes = maskFitProbes("111111X");
    expect(probes.length).toBe(4);
    expect(probes.every((probe) => probe.telephone.length === 7)).toBe(true);
  });
});

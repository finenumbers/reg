/**
 * Mask lookup by the pattern key of the loaded catalog.
 * The final choice still calls maskFits and maskOutranks, the same order as
 * matchNumberMask and rtu_mask_lookup. A bucket may contain an extra row.
 * It must not omit a mask that fits.
 */

import { FREE_CALL_DIRECTION, MOBILE_RF_DIRECTION } from "@/modules/rtu/columns";
import {
  maskAbcRank,
  maskCategory,
  maskFits,
  maskLiterals,
  maskOutranks,
  maskRepeats,
  maskSignificant,
  matchNumberMask,
  type MaskCandidate,
  type MaskMatch,
  type MaskMatchInput,
} from "@/modules/masks/match";

const MASK_BODY = /^[0-9A-DX-Z]+$/;
const LETTERS = 7;

type IndexedMask = {
  row: MaskCandidate;
  literals: number;
  repeats: number;
};

type Scored = {
  row: MaskCandidate;
  literals: number;
  repeats: number;
  rank: number;
  sortIndex: number;
};

export type MaskIndex = {
  lookup(input: MaskMatchInput): MaskMatch | null;
};

type ProbeLists = number[][];

const PROBES: ProbeLists[] = [];

function popcount(value: number): number {
  let count = 0;
  let rest = value;
  while (rest) {
    count += rest & 1;
    rest >>>= 1;
  }
  return count;
}

function probesFor(length: number): ProbeLists {
  const cached = PROBES[length];
  if (cached) return cached;
  const byLiterals: ProbeLists = [];
  for (let literals = 0; literals <= length; literals += 1) byLiterals.push([]);
  const limit = 1 << length;
  for (let bits = 0; bits < limit; bits += 1) {
    byLiterals[popcount(bits)]?.push(bits);
  }
  PROBES[length] = byLiterals;
  return byLiterals;
}

function patternKey(category: string, literals: string, classes: string): string {
  return `${category}\0${literals}\0${classes}`;
}

function storedKey(category: string, significant: string): string | null {
  if (!MASK_BODY.test(significant) || significant.length > LETTERS) return null;
  let literal = "";
  let classes = "";
  const seen = new Map<string, string>();
  for (const symbol of significant) {
    if (symbol >= "0" && symbol <= "9") {
      literal += symbol;
      continue;
    }
    literal += "*";
    let id = seen.get(symbol);
    if (id == null) {
      id = String(seen.size);
      seen.set(symbol, id);
    }
    classes += id;
  }
  return patternKey(category, literal, classes);
}

function probeKey(category: string, telephone: string, bits: number): string {
  let literal = "";
  let classes = "";
  const seen = new Map<string, string>();
  for (let i = 0; i < telephone.length; i += 1) {
    const digit = telephone[i] ?? "";
    if ((bits & (1 << i)) !== 0) {
      literal += digit;
      continue;
    }
    literal += "*";
    let id = seen.get(digit);
    if (id == null) {
      id = String(seen.size);
      seen.set(digit, id);
    }
    classes += id;
  }
  return patternKey(category, literal, classes);
}

/** A local number that follows the mask. Null when the mask cannot fit one. */
export function canonicalTelephone(mask: string): string | null {
  const significant = maskSignificant(mask);
  if (!MASK_BODY.test(significant) || significant.length < 5 || significant.length > 7) {
    return null;
  }
  const assigned = new Map<string, string>();
  let next = 1;
  let telephone = "";
  for (const symbol of significant) {
    if (symbol >= "0" && symbol <= "9") {
      telephone += symbol;
      continue;
    }
    let digit = assigned.get(symbol);
    if (digit == null) {
      digit = String(next);
      next += 1;
      assigned.set(symbol, digit);
    }
    telephone += digit;
  }
  return telephone;
}

export type MaskFitProbe = {
  mask: string;
  telephone: string;
  expect: boolean;
};

function flipOne(mask: string, telephone: string): string {
  const significant = maskSignificant(mask);
  const chars = telephone.split("");
  let index = 0;
  for (let i = 0; i < significant.length; i += 1) {
    const symbol = significant[i] ?? "";
    if (symbol >= "0" && symbol <= "9") {
      index = i;
      break;
    }
  }
  const current = chars[index] ?? "0";
  const flipped = current === "9" ? "8" : String(Number(current) + 1);
  chars[index] = flipped;
  return chars.join("");
}

/** Four comparisons of maskFits with rtu_mask_fits. The SQL result is only a count. */
export function maskFitProbes(mask: string): MaskFitProbe[] {
  const significant = maskSignificant(mask);
  if (significant.length < 5 || significant.length > 7) return [];
  const probes: MaskFitProbe[] = [];
  const canonical = canonicalTelephone(mask);
  if (canonical) {
    probes.push({
      mask,
      telephone: canonical,
      expect: maskFits(mask, canonical),
    });
    const flipped = flipOne(mask, canonical);
    probes.push({ mask, telephone: flipped, expect: maskFits(mask, flipped) });
  }
  const zeros = "0".repeat(significant.length);
  const ones = "1".repeat(significant.length);
  probes.push({ mask, telephone: zeros, expect: maskFits(mask, zeros) });
  probes.push({ mask, telephone: ones, expect: maskFits(mask, ones) });
  return probes;
}

function sameMatch(left: MaskMatch | null, right: MaskMatch | null): boolean {
  if (left == null || right == null) return left == null && right == null;
  return (
    left.mask === right.mask &&
    left.maskType === right.maskType &&
    left.purchase === right.purchase &&
    left.premium === right.premium
  );
}

function inputFor(row: MaskCandidate, telephone: string): MaskMatchInput {
  if (row.category === "Мобильный") {
    return {
      city: MOBILE_RF_DIRECTION,
      cityAlert: false,
      abc: row.abc?.trim() ?? "",
      telephone,
    };
  }
  if (row.category === "Бесплатный вызов") {
    return {
      city: FREE_CALL_DIRECTION,
      cityAlert: false,
      abc: row.abc?.trim() ?? "",
      telephone,
    };
  }
  return {
    city: "Город",
    cityAlert: false,
    abc: row.abc?.trim() ?? "",
    telephone,
  };
}

/**
 * True when this slice of the loaded file picks the same row as the full scan.
 * The yellow-city check runs on the first slice.
 */
export function indexAgrees(
  index: MaskIndex,
  rows: readonly MaskCandidate[],
  start: number,
  count: number,
): boolean {
  if (start === 0) {
    const blocked = { city: "Город", cityAlert: true, abc: "", telephone: "1234567" };
    if (!sameMatch(index.lookup(blocked), matchNumberMask(blocked, rows))) return false;
  }
  const end = Math.min(rows.length, start + count);
  for (let i = start; i < end; i += 1) {
    const row = rows[i];
    if (!row) continue;
    const telephone = canonicalTelephone(row.mask);
    if (!telephone) continue;
    const input = inputFor(row, telephone);
    if (!sameMatch(index.lookup(input), matchNumberMask(input, rows))) return false;
  }
  return true;
}

function toMatch(row: MaskCandidate): MaskMatch {
  return {
    mask: row.mask,
    maskType: row.maskType ?? "",
    purchase: row.purchase ?? "",
    premium: row.premium ?? "",
  };
}

export function buildMaskIndex(rows: readonly MaskCandidate[]): MaskIndex {
  const buckets = new Map<string, IndexedMask[]>();
  const overflow: IndexedMask[] = [];
  for (const row of rows) {
    const significant = maskSignificant(row.mask);
    const indexed: IndexedMask = {
      row,
      literals: maskLiterals(row.mask),
      repeats: maskRepeats(row.mask),
    };
    const key =
      significant.length === row.digitLength ? storedKey(row.category, significant) : null;
    if (!key) {
      overflow.push(indexed);
      continue;
    }
    const list = buckets.get(key);
    if (list) list.push(indexed);
    else buckets.set(key, [indexed]);
  }

  return {
    lookup(input: MaskMatchInput): MaskMatch | null {
      const category = maskCategory(input.city, input.cityAlert);
      if (!category) return null;
      const telephone = input.telephone.trim();
      if (!/^\d+$/.test(telephone) || telephone.length < 5 || telephone.length > 7) {
        return null;
      }
      const abc = input.abc.trim();
      const probes = probesFor(telephone.length);
      const consider = (item: IndexedMask, best: Scored | null): Scored | null => {
        if (item.row.category !== category || item.row.digitLength !== telephone.length) {
          return best;
        }
        const rank = maskAbcRank(item.row.abc, abc);
        if (rank == null || !maskFits(item.row.mask, telephone)) return best;
        const score: Scored = {
          row: item.row,
          literals: item.literals,
          repeats: item.repeats,
          rank,
          sortIndex: item.row.sortIndex,
        };
        if (best == null || maskOutranks(score, best)) return score;
        return best;
      };
      for (let literals = telephone.length; literals >= 0; literals -= 1) {
        let best: Scored | null = null;
        for (const item of overflow) {
          if (item.literals !== literals) continue;
          best = consider(item, best);
        }
        for (const bits of probes[literals] ?? []) {
          const bucket = buckets.get(probeKey(category, telephone, bits));
          if (!bucket) continue;
          for (const item of bucket) best = consider(item, best);
        }
        if (best) return toMatch(best.row);
      }
      return null;
    },
  };
}

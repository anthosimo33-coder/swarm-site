import { describe, expect, it } from "vitest";
import { GENDER_V, genderRequeue } from "../../convex/radarStore";
import { GONE_CODES } from "../../convex/tiktokPage";

// 13/12/2026 : le 04/12, 4 580 comptes abandonnés par la lecture IA du genre sur un faux « compte disparu » (tout statusCode
// TikTok non nul valait disparu). Ils sont remis en file une fois ; un abandon d'après la correction ne l'est pas.
describe("genre : remise en file des abandons d'avant la version 3", () => {
  it("un abandon d'avant (v 2, 3 essais, pas lu) est remis en file", () => {
    expect(GENDER_V).toBe(3);
    expect(genderRequeue({ done: false, tries: 3, v: 2 })).toBe(true);
    expect(genderRequeue({ done: false, tries: 3 })).toBe(true);
  });
  it("ni un compte lu, ni un compte encore en cours, ni un abandon d'après", () => {
    expect(genderRequeue({ done: true, tries: 3, v: 2 })).toBe(false);
    expect(genderRequeue({ done: false, tries: 2, v: 2 })).toBe(false);
    expect(genderRequeue({ done: false, tries: 3, v: 3 })).toBe(false);
  });
  it("seuls les codes « n'existe pas / pas visible » valent disparu", () => {
    expect(GONE_CODES.has(10202) && GONE_CODES.has(10204) && GONE_CODES.has(10221)).toBe(true);
    expect(GONE_CODES.has(10000) || GONE_CODES.has(10101)).toBe(false);
  });
});

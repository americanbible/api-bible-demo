import { describe, expect, it } from "vitest";
import { formatCount, formatNumber, formatNumberRange } from "@/utils/format";

describe("formatNumber", () => {
  it("groups thousands", () => {
    expect(formatNumber(1234567)).toBe("1,234,567");
  });
});

describe("formatNumberRange", () => {
  it("joins the ends with an en dash", () => {
    expect(formatNumberRange(1, 10)).toBe("1–10");
    expect(formatNumberRange(1001, 1010)).toBe("1,001–1,010");
  });

  it("shows one number when the ends are the same", () => {
    expect(formatNumberRange(11, 11)).toBe("11");
  });
});

describe("formatCount", () => {
  it.each([
    [0, "0 verses"],
    [1, "1 verse"],
    [2, "2 verses"],
    [1234, "1,234 verses"],
  ])("formats %i", (count, text) => {
    expect(formatCount(count, "verse", "verses")).toBe(text);
  });
});

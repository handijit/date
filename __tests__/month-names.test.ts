import { describe, expect, test } from "vitest";

import MONTH_NAMES from "../lib/modules/month-names";

describe("MONTH_NAMES", () => {
  test("should list the months January first", () => {
    expect(MONTH_NAMES).toEqual([
      "Ocak",
      "Şubat",
      "Mart",
      "Nisan",
      "Mayıs",
      "Haziran",
      "Temmuz",
      "Ağustos",
      "Eylül",
      "Ekim",
      "Kasım",
      "Aralık",
    ]);
    expect(MONTH_NAMES[new Date(Date.UTC(2026, 10, 1)).getUTCMonth()]).toBe(
      "Kasım"
    );
  });

  test("should be frozen", () => {
    expect(Object.isFrozen(MONTH_NAMES)).toBe(true);
    expect(() => {
      (MONTH_NAMES as string[]).push("Onüçüncü");
    }).toThrow(TypeError);
  });
});

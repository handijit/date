import { describe, expect, test } from "vitest";

import DAY_NAMES from "../lib/modules/day-names";

describe("DAY_NAMES", () => {
  test("should list the days Monday first", () => {
    expect(DAY_NAMES).toEqual([
      "Pazartesi",
      "Salı",
      "Çarşamba",
      "Perşembe",
      "Cuma",
      "Cumartesi",
      "Pazar",
    ]);
  });

  test("should be frozen", () => {
    expect(Object.isFrozen(DAY_NAMES)).toBe(true);
    expect(() => {
      (DAY_NAMES as string[])[0] = "Monday";
    }).toThrow(TypeError);
  });
});

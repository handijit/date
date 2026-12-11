import { describe, expect, test } from "vitest";

import addDays from "../lib/modules/add-days";
import daysBetween from "../lib/modules/days-between";

describe("daysBetween", () => {
  test.each([
    ["2026-11-10", "2026-12-10", 30],
    ["2026-11-10", "2026-11-03", -7],
    ["2026-11-10", "2026-11-10", 0],
    ["2028-01-01", "2029-01-01", 366],
    ["2026-01-01", "2027-01-01", 365],
    ["2100-02-28", "2100-03-01", 1],
    ["2000-02-28", "2000-03-01", 2],
    ["2026-03-28", "2026-03-30", 2],
    ["2026-10-24", "2026-10-26", 2],
    ["0001-01-01", "9999-12-31", 3_652_058],
    ["1582-10-04", "1582-10-15", 11],
  ])("should count from %s to %s as %d", (from, to, expected) => {
    expect(daysBetween(from, to)).toBe(expected);
  });

  test("should never return -0", () => {
    expect(Object.is(daysBetween("2026-11-10", "2026-11-10"), 0)).toBe(true);
  });

  test.each([1, -1, 59, 365, 366, -1461, 100_000])(
    "should invert addDays for %d days",
    (days) => {
      expect(daysBetween("2024-02-29", addDays("2024-02-29", days))).toBe(days);
    }
  );

  test("should check both dates", () => {
    expect(() => daysBetween("2026-02-30", "2026-03-01")).toThrow(
      'daysBetween: expected a real calendar date like "2026-11-10", received "2026-02-30"'
    );
    expect(() => daysBetween("2026-03-01", "nope")).toThrow(RangeError);
    expect(() =>
      daysBetween("2026-03-01", new Date(0) as unknown as string)
    ).toThrow(TypeError);
    expect(() => daysBetween(0 as unknown as string, "2026-03-01")).toThrow(
      TypeError
    );
  });
});

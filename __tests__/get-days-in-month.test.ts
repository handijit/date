import { describe, expect, test } from "vitest";

import getDaysInMonth from "../lib/modules/get-days-in-month";

describe("getDaysInMonth", () => {
  test("should give every month of a common year", () => {
    expect(
      Array.from({ length: 12 }, (_, index) => getDaysInMonth(2026, index + 1))
    ).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  });

  test.each([
    [2028, 29],
    [2026, 28],
    [2000, 29],
    [1900, 28],
    [2100, 28],
    [2400, 29],
    [4, 29],
    [1, 28],
    [9999, 28],
    [1600, 29],
  ])("should give February %d %d days", (year, expected) => {
    expect(getDaysInMonth(year, 2)).toBe(expected);
  });

  test.each([
    [0, 1, "year from 1 to 9999, received 0"],
    [10_000, 1, "year from 1 to 9999, received 10000"],
    [2026.5, 1, "year from 1 to 9999, received 2026.5"],
    [NaN, 1, "year from 1 to 9999, received NaN"],
    [Infinity, 1, "year from 1 to 9999, received Infinity"],
    [2026, 0, "month from 1 to 12, received 0"],
    [2026, 13, "month from 1 to 12, received 13"],
    [2026, 2.5, "month from 1 to 12, received 2.5"],
    [2026, -0.5, "month from 1 to 12, received -0.5"],
  ])("should throw a RangeError for %d-%d", (year, month, message) => {
    expect(() => getDaysInMonth(year, month)).toThrow(
      new RangeError(`getDaysInMonth: expected a ${message}`)
    );
  });

  test("should accept -0 as no year and 2.0 as February", () => {
    expect(() => getDaysInMonth(-0, 1)).toThrow(RangeError);
    expect(getDaysInMonth(2028, 2.0)).toBe(29);
  });

  test.each([
    ["2026", 2, "string and number"],
    [2026, "2", "number and string"],
    [null, 2, "null and number"],
    [2026, undefined, "number and undefined"],
  ])("should throw a TypeError for (%j, %j)", (year, month, names) => {
    expect(() =>
      getDaysInMonth(year as unknown as number, month as unknown as number)
    ).toThrow(
      new TypeError(
        `getDaysInMonth: expected the year and the month as numbers, received ${names}`
      )
    );
  });
});

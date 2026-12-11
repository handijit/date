import { describe, expect, test } from "vitest";

import addDays from "../lib/modules/add-days";

describe("addDays", () => {
  test.each([
    ["2026-11-10", 30, "2026-12-10"],
    ["2026-12-31", 1, "2027-01-01"],
    ["2027-01-01", -1, "2026-12-31"],
    ["2028-02-28", 1, "2028-02-29"],
    ["2028-03-01", -1, "2028-02-29"],
    ["2026-02-28", 1, "2026-03-01"],
    ["1900-02-28", 1, "1900-03-01"],
    ["2000-02-28", 1, "2000-02-29"],
    ["2026-01-31", 28, "2026-02-28"],
    ["2026-11-10", 0, "2026-11-10"],
    ["2026-11-10", -0, "2026-11-10"],
    ["2026-03-28", 1, "2026-03-29"],
    ["2026-10-25", 1, "2026-10-26"],
    ["0001-01-01", 3_652_058, "9999-12-31"],
    ["9999-12-31", -3_652_058, "0001-01-01"],
    ["0099-12-31", 1, "0100-01-01"],
    ["1582-10-04", 1, "1582-10-05"],
  ])("should move %s by %d days to %s", (date, days, expected) => {
    expect(addDays(date, days)).toBe(expected);
  });

  test("should step through the 29th of February day by day", () => {
    let date = "2096-02-27";
    const seen: string[] = [];
    for (let i = 0; i < 4; i++) {
      date = addDays(date, 1);
      seen.push(date);
    }
    expect(seen).toEqual([
      "2096-02-28",
      "2096-02-29",
      "2096-03-01",
      "2096-03-02",
    ]);
  });

  test.each([
    ["0001-01-01", -1],
    ["9999-12-31", 1],
    ["2026-01-01", 2 ** 53 - 1],
    ["2026-01-01", -(2 ** 53 - 1)],
  ])(
    "should throw a RangeError when %s moved by %d leaves 0001 to 9999",
    (date, days) => {
      expect(() => addDays(date, days)).toThrow(
        new RangeError(
          "addDays: the result is outside the supported years 0001 to 9999"
        )
      );
    }
  );

  test.each([1.5, NaN, Infinity, -Infinity, 2 ** 53])(
    "should throw a RangeError for %d days",
    (days) => {
      expect(() => addDays("2026-11-10", days)).toThrow(
        `addDays: expected days to be a whole number, received ${String(days)}`
      );
    }
  );

  test.each([
    ["1", "string"],
    [null, "null"],
    [undefined, "undefined"],
    [1n, "bigint"],
  ])("should throw a TypeError for days %s (%s)", (days, name) => {
    expect(() => addDays("2026-11-10", days as unknown as number)).toThrow(
      new TypeError(`addDays: expected days to be a number, received ${name}`)
    );
  });

  test.each([
    "2026-02-30",
    "2026-02-29",
    "1900-02-29",
    "0000-12-31",
    "2026-13-01",
    "2026-00-10",
    "2026-01-00",
    "2026-1-1",
    " 2026-01-01",
    "2026-01-01\n",
    "2026-01-01T00:00",
    "２０２６-01-01",
    "",
  ])("should throw a RangeError for the calendar date %j", (date) => {
    expect(() => addDays(date, 1)).toThrow(RangeError);
  });

  test("should name the function and echo at most 32 characters of a bad date", () => {
    expect(() => addDays("x".repeat(40), 1)).toThrow(
      new RangeError(
        `addDays: expected a real calendar date like "2026-11-10", received "${"x".repeat(32)}"`
      )
    );
  });

  test.each([
    [new Date(0), "object"],
    [0, "number"],
    [null, "null"],
  ])(
    "should throw a TypeError for an instant or a non-date %j",
    (date, name) => {
      expect(() => addDays(date as unknown as string, 1)).toThrow(
        new TypeError(
          `addDays: expected a calendar date string like "2026-11-10", received ${name}`
        )
      );
    }
  );
});

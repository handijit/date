import { describe, expect, test } from "vitest";

import formatDueIn from "../lib/modules/format-due-in";

// 18 December 2026, 23:30 in Istanbul (20:30 UTC).
const NOW = Date.UTC(2026, 11, 18, 20, 30);

describe("formatDueIn", () => {
  test.each([
    ["2026-12-18", "bugün"],
    ["2026-12-19", "yarın"],
    ["2026-12-17", "dün"],
    ["2026-12-21", "3 gün sonra"],
    ["2026-12-13", "5 gün geçti"],
    ["2027-12-18", "365 gün sonra"],
  ])("should write %s as %j", (date, expected) => {
    expect(formatDueIn(date, { now: NOW })).toBe(expected);
  });

  test("should count from the company's day, not the UTC day", () => {
    // 22:30 UTC is already 19 December in Istanbul.
    const now = Date.UTC(2026, 11, 18, 22, 30);
    expect(formatDueIn("2026-12-19", { now })).toBe("bugün");
    expect(formatDueIn("2026-12-19", { now, timeZone: "UTC" })).toBe("yarın");
  });

  test.each(["2026-02-30", "18.12.2026", ""])(
    "should throw a RangeError for the calendar date %j",
    (date) => {
      expect(() => formatDueIn(date, { now: NOW })).toThrow(RangeError);
    }
  );

  test("should name the function in a TypeError", () => {
    expect(() => formatDueIn(new Date(NOW) as unknown as string)).toThrow(
      new TypeError(
        'formatDueIn: expected a calendar date string like "2026-11-10", received object'
      )
    );
  });
});

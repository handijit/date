import { afterEach, describe, expect, test, vi } from "vitest";

import formatRelativeTime from "../lib/modules/format-relative-time";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const NOW = Date.UTC(2026, 11, 15, 11, 5); // 15 Aralık 2026, 14:05 in Istanbul

/** An Istanbul wall time of December 2026 (UTC+3) as an instant. */
const istanbul = (day: number, hour: number, minute = 0): number =>
  Date.UTC(2026, 11, day, hour - 3, minute);

describe("formatRelativeTime", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test.each([
    [0, "az önce"],
    [59_999, "az önce"],
    [-59_999, "az önce"],
    [MINUTE, "1 dakika önce"],
    [5 * MINUTE + 59_999, "5 dakika önce"],
    [59 * MINUTE + 59_999, "59 dakika önce"],
    [HOUR, "1 saat önce"],
    [3 * HOUR + 59 * MINUTE, "3 saat önce"],
    [-MINUTE, "1 dakika sonra"],
    [-5 * MINUTE, "5 dakika sonra"],
    [-2 * HOUR, "2 saat sonra"],
  ])("should write %j ms before now as %s", (before, expected) => {
    expect(formatRelativeTime(NOW - before, { now: NOW })).toBe(expected);
  });

  test("should count hours, not dates, under a day", () => {
    // 23:30 yesterday at 14:05 is "14 saat önce", not "dün".
    expect(formatRelativeTime(istanbul(14, 23, 30), { now: NOW })).toBe(
      "14 saat önce"
    );
    expect(formatRelativeTime(istanbul(14, 14, 6), { now: NOW })).toBe(
      "23 saat önce"
    );
    expect(formatRelativeTime(istanbul(16, 2), { now: NOW })).toBe(
      "11 saat sonra"
    );
  });

  test.each([
    [istanbul(14, 14, 5), "dün"],
    [istanbul(14, 0, 0), "dün"],
    [istanbul(13, 23, 59), "2 gün önce"],
    [istanbul(12, 9), "3 gün önce"],
    [istanbul(9, 0), "6 gün önce"],
    [istanbul(8, 23, 59), "8 Ara"],
    [Date.UTC(2026, 10, 6, 9), "6 Kas"],
    [Date.UTC(2025, 10, 6, 9), "6 Kas 2025"],
    [istanbul(16, 14, 5), "yarın"],
    [istanbul(16, 23, 59), "yarın"],
    [istanbul(17, 0), "2 gün sonra"],
    [istanbul(21, 23, 59), "6 gün sonra"],
    [istanbul(22, 0), "22 Ara"],
    [Date.UTC(2027, 0, 2, 9), "2 Oca 2027"],
  ])("should write %j as %s by calendar days", (date, expected) => {
    expect(formatRelativeTime(date, { now: new Date(NOW) })).toBe(expected);
  });

  describe("maxDays", () => {
    test.each([
      [istanbul(9, 0), "6 gün önce"],
      [istanbul(8, 23, 59), "7 gün önce"],
      [Date.UTC(2026, 10, 15, 9), "30 gün önce"],
      [Date.UTC(2026, 10, 14, 9), "14 Kas"],
      [Date.UTC(2027, 0, 14, 9), "30 gün sonra"],
      [Date.UTC(2027, 0, 15, 9), "15 Oca 2027"],
    ])("should write %j as %s with maxDays 30", (date, expected) => {
      expect(formatRelativeTime(date, { now: NOW, maxDays: 30 })).toBe(
        expected
      );
    });

    test("should write the date from two days with maxDays 1", () => {
      expect(
        formatRelativeTime(istanbul(14, 9), { now: NOW, maxDays: 1 })
      ).toBe("dün");
      expect(
        formatRelativeTime(istanbul(13, 9), { now: NOW, maxDays: 1 })
      ).toBe("13 Ara");
    });

    test.each([0, -1, 1.5, NaN, Infinity])(
      "should throw a RangeError for maxDays %d",
      (maxDays) => {
        expect(() => formatRelativeTime(NOW, { now: NOW, maxDays })).toThrow(
          new RangeError(
            `formatRelativeTime: expected maxDays to be a whole number from 1, received ${String(maxDays)}`
          )
        );
      }
    );

    test("should throw a TypeError for a maxDays that is not a number", () => {
      expect(() =>
        formatRelativeTime(NOW, { maxDays: "30" as unknown as number })
      ).toThrow(
        new TypeError(
          "formatRelativeTime: expected maxDays to be a number, received string"
        )
      );
    });
  });

  test("should count calendar days in the time zone", () => {
    // 20:30 UTC on the 13th is the 13th in UTC but 23:30 on the 13th in Istanbul too;
    // 21:30 UTC is already the 14th in Istanbul.
    const at = Date.UTC(2026, 11, 13, 21, 30);
    expect(formatRelativeTime(at, { now: NOW })).toBe("dün");
    expect(formatRelativeTime(at, { now: NOW, timeZone: "UTC" })).toBe(
      "2 gün önce"
    );
  });

  test("should call 24 hours on one 25-hour date a day ago", () => {
    // Berlin sets its clock back on 25 October 2026: that date lasts 25 hours.
    const berlin = { timeZone: "Europe/Berlin" };
    const midnight = Date.UTC(2026, 9, 24, 22); // 00:00 on the 25th in Berlin
    expect(
      formatRelativeTime(midnight, { ...berlin, now: midnight + 24.5 * HOUR })
    ).toBe("dün");
    expect(
      formatRelativeTime(midnight + 24.5 * HOUR, { ...berlin, now: midnight })
    ).toBe("yarın");
  });

  test("should compare with the clock when now is not given", () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    expect(formatRelativeTime(NOW - 5 * MINUTE)).toBe("5 dakika önce");
    expect(formatRelativeTime(new Date(istanbul(12, 9)))).toBe("3 gün önce");
  });

  test.each([
    [NaN, "formatRelativeTime: received an invalid date"],
    [
      -Infinity,
      "formatRelativeTime: the date is outside the supported years 0001 to 9999",
    ],
  ])("should throw a RangeError for the date %j", (date, message) => {
    expect(() => formatRelativeTime(date, { now: NOW })).toThrow(
      new RangeError(message)
    );
  });

  test("should throw for a now that is not an instant", () => {
    expect(() => formatRelativeTime(NOW, { now: NaN })).toThrow(
      new RangeError("formatRelativeTime (now): received an invalid date")
    );
    expect(() =>
      formatRelativeTime(NOW, { now: null as unknown as number })
    ).toThrow(
      new TypeError(
        "formatRelativeTime (now): expected a Date or a timestamp in milliseconds, received null"
      )
    );
  });

  test("should check the time zone even a minute away", () => {
    expect(() =>
      formatRelativeTime(NOW, { now: NOW, timeZone: "Mars/Olympus" })
    ).toThrow(
      new RangeError(
        'formatRelativeTime: unknown time zone "Mars/Olympus", expected an IANA name like "Europe/Istanbul"'
      )
    );
    expect(() =>
      formatRelativeTime(NOW, { now: NOW, timeZone: 3 as unknown as string })
    ).toThrow(
      new TypeError(
        "formatRelativeTime: expected timeZone to be a string, received number"
      )
    );
  });
});

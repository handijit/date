import { describe, expect, test } from "vitest";

import instantToZonedTime from "../lib/modules/instant-to-zoned-time";
import zonedTimeToInstant from "../lib/modules/zoned-time-to-instant";

const BERLIN = { timeZone: "Europe/Berlin" };
const NEW_YORK = { timeZone: "America/New_York" };
const LORD_HOWE = { timeZone: "Australia/Lord_Howe" };

describe("zonedTimeToInstant", () => {
  test("should read Istanbul's wall clock by default", () => {
    expect(zonedTimeToInstant("2026-11-12", "09:00")).toBe(
      Date.UTC(2026, 10, 12, 6, 0)
    );
    expect(zonedTimeToInstant("2026-11-12", "09:00:42")).toBe(
      Date.UTC(2026, 10, 12, 6, 0, 42)
    );
    expect(zonedTimeToInstant("2026-11-12", "09:00", { timeZone: "UTC" })).toBe(
      Date.UTC(2026, 10, 12, 9, 0)
    );
    expect(
      zonedTimeToInstant("2026-11-12", "09:00", { timeZone: undefined })
    ).toBe(Date.UTC(2026, 10, 12, 6, 0));
  });

  test("should read Istanbul's summer time before 2016 and its fixed +03:00 after", () => {
    expect(zonedTimeToInstant("2015-01-15", "12:00")).toBe(
      Date.UTC(2015, 0, 15, 10, 0)
    );
    expect(zonedTimeToInstant("2015-07-15", "12:00")).toBe(
      Date.UTC(2015, 6, 15, 9, 0)
    );
    expect(zonedTimeToInstant("2026-01-15", "12:00")).toBe(
      Date.UTC(2026, 0, 15, 9, 0)
    );
  });

  test.each([
    // Berlin goes forward at 02:00 on 29 March 2026: 02:00 to 02:59 never happen.
    ["2026-03-29", "01:59:59", Date.UTC(2026, 2, 29, 0, 59, 59)],
    ["2026-03-29", "02:00", Date.UTC(2026, 2, 29, 1, 0)],
    ["2026-03-29", "02:30", Date.UTC(2026, 2, 29, 1, 30)],
    ["2026-03-29", "03:00", Date.UTC(2026, 2, 29, 1, 0)],
    ["2026-03-29", "03:30", Date.UTC(2026, 2, 29, 1, 30)],
    ["2026-03-29", "01:30", Date.UTC(2026, 2, 29, 0, 30)],
  ])(
    "should move a skipped Berlin time forward (%s %s)",
    (date, time, expected) => {
      expect(zonedTimeToInstant(date, time, BERLIN)).toBe(expected);
    }
  );

  test.each([
    // Berlin goes back at 03:00 on 25 October 2026: 02:00 to 02:59 happen twice.
    ["2026-10-25", "01:59", Date.UTC(2026, 9, 24, 23, 59)],
    ["2026-10-25", "02:00", Date.UTC(2026, 9, 25, 0, 0)],
    ["2026-10-25", "02:30", Date.UTC(2026, 9, 25, 0, 30)],
    ["2026-10-25", "02:59:59", Date.UTC(2026, 9, 25, 0, 59, 59)],
    ["2026-10-25", "03:00", Date.UTC(2026, 9, 25, 2, 0)],
  ])(
    "should take the first of a repeated Berlin time (%s %s)",
    (date, time, expected) => {
      expect(zonedTimeToInstant(date, time, BERLIN)).toBe(expected);
    }
  );

  test("should handle New York's transitions", () => {
    expect(zonedTimeToInstant("2026-03-08", "02:30", NEW_YORK)).toBe(
      Date.UTC(2026, 2, 8, 7, 30)
    );
    expect(zonedTimeToInstant("2026-11-01", "01:30", NEW_YORK)).toBe(
      Date.UTC(2026, 10, 1, 5, 30)
    );
  });

  test("should handle a half-hour daylight saving change (Lord Howe)", () => {
    // Forward 02:00 → 02:30 on 4 October 2026; back 02:00 → 01:30 on 5 April 2026.
    expect(zonedTimeToInstant("2026-10-04", "02:15", LORD_HOWE)).toBe(
      Date.UTC(2026, 9, 3, 15, 45)
    );
    expect(zonedTimeToInstant("2026-04-05", "01:45", LORD_HOWE)).toBe(
      Date.UTC(2026, 3, 4, 14, 45)
    );
  });

  test("should move a time on the day Samoa skipped forward by the whole day", () => {
    const instant = zonedTimeToInstant("2011-12-30", "12:00", {
      timeZone: "Pacific/Apia",
    });
    expect(instant).toBe(Date.UTC(2011, 11, 30, 22, 0));
    expect(
      instantToZonedTime(instant, { timeZone: "Pacific/Apia" })
    ).toMatchObject({ date: "2011-12-31", time: "12:00:00", offset: "+14:00" });
  });

  test("should count the seconds of local mean time", () => {
    // Istanbul kept +01:55:52 until 1880.
    expect(zonedTimeToInstant("1850-01-01", "12:00")).toBe(
      Date.UTC(1850, 0, 1, 10, 4, 8)
    );
    // Berlin's +00:53:28 ended at midnight on 1 April 1893, a gap of 6 min 32 s.
    expect(zonedTimeToInstant("1893-04-01", "00:01", BERLIN)).toBe(
      Date.UTC(1893, 2, 31, 23, 7, 32)
    );
  });

  test("should round-trip every quarter hour of a year in Berlin", () => {
    let mismatches = 0;
    const start = Date.UTC(2026, 0, 1);
    for (
      let instant = start;
      instant < start + 366 * 86_400_000;
      instant += 900_000
    ) {
      const { date, time } = instantToZonedTime(instant, BERLIN);
      const back = zonedTimeToInstant(date, time, BERLIN);
      // Only the second reading of the repeated hour maps back to its first reading.
      if (back !== instant && back !== instant - 3_600_000) mismatches++;
    }
    expect(mismatches).toBe(0);
  });

  test("should reach the ends of the supported range", () => {
    expect(zonedTimeToInstant("0001-01-02", "00:00", { timeZone: "UTC" })).toBe(
      -62135510400000
    );
    expect(
      zonedTimeToInstant("9999-12-30", "23:59:59", { timeZone: "UTC" })
    ).toBe(253402214399000);
    expect(
      zonedTimeToInstant("9999-12-30", "10:00", { timeZone: "Etc/GMT+12" })
    ).toBe(253402207200000);
  });

  test.each([
    ["0001-01-01", "00:00", "UTC"],
    ["0001-01-02", "13:00", "Etc/GMT-14"],
    ["9999-12-31", "23:59", "UTC"],
  ])(
    "should refuse %s %s in %s, outside the instants it reads",
    (date, time, timeZone) => {
      expect(() => zonedTimeToInstant(date, time, { timeZone })).toThrow(
        new RangeError(
          "zonedTimeToInstant: the date is outside the supported years 0001 to 9999"
        )
      );
    }
  );

  test.each([
    "24:00",
    "9:30",
    "09:60",
    "09:30:60",
    "09:30:5",
    "",
    "0930",
    "09:30 ",
    "09:30:00.000",
  ])("should throw a RangeError for the time %j", (time) => {
    expect(() => zonedTimeToInstant("2026-11-12", time)).toThrow(
      new RangeError(
        `zonedTimeToInstant: expected a time of day like "09:30", received "${time}"`
      )
    );
  });

  test("should echo at most 32 characters of a bad time", () => {
    expect(() => zonedTimeToInstant("2026-11-12", "9".repeat(40))).toThrow(
      `received "${"9".repeat(32)}"`
    );
  });

  test.each([
    [930, "number"],
    [null, "null"],
  ])("should throw a TypeError for the time %j", (time, name) => {
    expect(() =>
      zonedTimeToInstant("2026-11-12", time as unknown as string)
    ).toThrow(
      new TypeError(
        `zonedTimeToInstant: expected a time of day string like "09:30", received ${name}`
      )
    );
  });

  test("should check the date, then the time, then the zone", () => {
    expect(() =>
      zonedTimeToInstant("2026-02-30", "99:99", { timeZone: "x" })
    ).toThrow(
      'zonedTimeToInstant: expected a real calendar date like "2026-11-10", received "2026-02-30"'
    );
    expect(() =>
      zonedTimeToInstant(new Date(0) as unknown as string, "09:00")
    ).toThrow(TypeError);
    expect(() =>
      zonedTimeToInstant("2026-11-12", "09:00", { timeZone: "Mars/Olympus" })
    ).toThrow(
      'zonedTimeToInstant: unknown time zone "Mars/Olympus", expected an IANA name like "Europe/Istanbul"'
    );
    expect(() =>
      zonedTimeToInstant("2026-11-12", "09:00", {
        timeZone: 3 as unknown as string,
      })
    ).toThrow(
      new TypeError(
        "zonedTimeToInstant: expected timeZone to be a string, received number"
      )
    );
  });
});

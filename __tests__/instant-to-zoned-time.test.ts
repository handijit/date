import { runInNewContext } from "node:vm";

import { describe, expect, test } from "vitest";

import instantToZonedTime from "../lib/modules/instant-to-zoned-time";

describe("instantToZonedTime", () => {
  test("should read Istanbul's wall clock by default", () => {
    expect(instantToZonedTime(Date.UTC(2026, 10, 12, 6, 0, 42, 125))).toEqual({
      date: "2026-11-12",
      time: "09:00:42",
      millisecond: 125,
      offsetSeconds: 10_800,
      offset: "+03:00",
    });
  });

  test.each([
    [
      Date.UTC(2026, 10, 12, 21, 0),
      "Europe/Istanbul",
      "2026-11-13",
      "00:00:00",
      "+03:00",
    ],
    [Date.UTC(2026, 10, 12, 21, 0), "UTC", "2026-11-12", "21:00:00", "+00:00"],
    [
      Date.UTC(2026, 6, 1, 9, 0),
      "Europe/Berlin",
      "2026-07-01",
      "11:00:00",
      "+02:00",
    ],
    [
      Date.UTC(2026, 10, 12, 9, 0),
      "America/New_York",
      "2026-11-12",
      "04:00:00",
      "-05:00",
    ],
    [
      Date.UTC(2026, 10, 12, 9, 0),
      "America/St_Johns",
      "2026-11-12",
      "05:30:00",
      "-03:30",
    ],
    [
      Date.UTC(2026, 10, 12, 9, 0),
      "Asia/Kathmandu",
      "2026-11-12",
      "14:45:00",
      "+05:45",
    ],
    [
      Date.UTC(2026, 10, 12, 9, 0),
      "Pacific/Kiritimati",
      "2026-11-12",
      "23:00:00",
      "+14:00",
    ],
    [
      Date.UTC(2026, 10, 12, 9, 0),
      "Etc/GMT+12",
      "2026-11-11",
      "21:00:00",
      "-12:00",
    ],
    [
      Date.UTC(2026, 10, 12, 9, 0),
      "+03:00",
      "2026-11-12",
      "12:00:00",
      "+03:00",
    ],
  ])("should read %d in %s", (instant, timeZone, date, time, offset) => {
    expect(instantToZonedTime(instant, { timeZone })).toMatchObject({
      date,
      time,
      offset,
    });
  });

  test("should keep each reading of Berlin's repeated hour apart", () => {
    const options = { timeZone: "Europe/Berlin" };
    const first = instantToZonedTime(Date.UTC(2026, 9, 25, 0, 30), options);
    const second = instantToZonedTime(Date.UTC(2026, 9, 25, 1, 30), options);
    expect(first).toMatchObject({ time: "02:30:00", offset: "+02:00" });
    expect(second).toMatchObject({ time: "02:30:00", offset: "+01:00" });
  });

  test("should write an offset with seconds (local mean time)", () => {
    expect(instantToZonedTime(Date.UTC(1850, 0, 1, 10, 4, 8))).toEqual({
      date: "1850-01-01",
      time: "12:00:00",
      millisecond: 0,
      offsetSeconds: 6952,
      offset: "+01:55:52",
    });
    expect(
      instantToZonedTime(Date.UTC(1800, 5, 1, 5), {
        timeZone: "America/New_York",
      })
    ).toMatchObject({ offsetSeconds: -17_762, offset: "-04:56:02" });
  });

  test("should give the millisecond before 1970 and on a Date", () => {
    expect(instantToZonedTime(-1, { timeZone: "UTC" })).toMatchObject({
      date: "1969-12-31",
      time: "23:59:59",
      millisecond: 999,
      offsetSeconds: 0,
    });
    expect(
      instantToZonedTime(new Date(Date.UTC(2026, 0, 1, 0, 0, 0, 7)), {
        timeZone: "UTC",
      }).millisecond
    ).toBe(7);
  });

  test("should cut a fraction of a millisecond toward zero, as Date does", () => {
    expect(instantToZonedTime(1.5, { timeZone: "UTC" })).toEqual({
      date: "1970-01-01",
      time: "00:00:00",
      millisecond: 1,
      offsetSeconds: 0,
      offset: "+00:00",
    });
    const beforeEpoch = instantToZonedTime(-0.5, { timeZone: "UTC" });
    expect(beforeEpoch).toMatchObject({ time: "00:00:00", millisecond: 0 });
    expect(Object.is(beforeEpoch.millisecond, 0)).toBe(true);
    expect(instantToZonedTime(-1.5, { timeZone: "UTC" })).toMatchObject({
      time: "23:59:59",
      millisecond: 999,
      offsetSeconds: 0,
    });
  });

  test("should read the ends of the range in the farthest zones", () => {
    expect(
      instantToZonedTime(-62135510400000, { timeZone: "Etc/GMT+12" })
    ).toMatchObject({ date: "0001-01-01", time: "12:00:00" });
    expect(
      instantToZonedTime(253402214399999, { timeZone: "Etc/GMT-14" })
    ).toMatchObject({ date: "9999-12-31", time: "13:59:59", millisecond: 999 });
  });

  test("should use the proleptic Gregorian calendar before 1582", () => {
    expect(
      instantToZonedTime(Date.UTC(1000, 0, 1), { timeZone: "UTC" }).date
    ).toBe("1000-01-01");
  });

  test("should read a Date from another realm", () => {
    const foreign = runInNewContext("new Date(86400000)") as Date;
    expect(instantToZonedTime(foreign, { timeZone: "UTC" }).date).toBe(
      "1970-01-02"
    );
  });

  test("should name the function in its errors", () => {
    expect(() => instantToZonedTime("2026-11-12" as unknown as number)).toThrow(
      new TypeError(
        "instantToZonedTime: expected a Date or a timestamp in milliseconds, received string"
      )
    );
    expect(() => instantToZonedTime(new Date(NaN))).toThrow(
      new RangeError("instantToZonedTime: received an invalid date")
    );
    expect(() => instantToZonedTime(253402214400000)).toThrow(RangeError);
    expect(() =>
      instantToZonedTime(0, { timeZone: "Europe/Atlantis" })
    ).toThrow(RangeError);
  });
});

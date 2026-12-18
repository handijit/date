// Every example of the README, as written there: a README example that does not run is a bug.
import { describe, expect, test } from "vitest";

import {
  addDays,
  addMonths,
  addYears,
  DAY_NAMES,
  daysBetween,
  endOfMonth,
  formatDateTime,
  formatDueIn,
  formatRelativeTime,
  formatShortDate,
  getDaysInMonth,
  getIsoWeekday,
  instantToZonedTime,
  isTimeOfDay,
  MONTH_NAMES,
  startOfMonth,
  today,
  zonedTimeToInstant,
} from "../lib/index";

describe("README", () => {
  test("quick start", () => {
    const due = addDays("2026-11-10", 30);
    expect(due).toBe("2026-12-10");
    expect(DAY_NAMES[getIsoWeekday(due) - 1]).toBe("Perşembe");
    const at = zonedTimeToInstant(due, "09:00");
    expect(at).toBe(1796882400000);
    expect(formatDateTime(at)).toBe("10.12.2026 09:00");
    expect(formatDateTime(at, { timeZone: "Europe/Berlin" })).toBe(
      "10.12.2026 07:00"
    );
    expect(instantToZonedTime(Date.UTC(2026, 11, 10, 21, 30)).date).toBe(
      "2026-12-11"
    );
  });

  test("addDays", () => {
    expect(addDays("2026-11-10", 30)).toBe("2026-12-10");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(addDays("2026-03-28", 1)).toBe("2026-03-29");
    expect(() => addDays("2026-02-30", 1)).toThrow(
      new RangeError(
        'addDays: expected a real calendar date like "2026-11-10", received "2026-02-30"'
      )
    );
    expect(() => addDays("2026-11-10", 1.5)).toThrow(
      new RangeError(
        "addDays: expected days to be a whole number, received 1.5"
      )
    );
  });

  test("addMonths and addYears", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2028-01-31", 1)).toBe("2028-02-29");
    expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
    expect(addYears("2028-02-29", 1)).toBe("2029-02-28");
  });

  test("startOfMonth and endOfMonth", () => {
    expect(startOfMonth("2026-11-18")).toBe("2026-11-01");
    expect(endOfMonth("2028-02-10")).toBe("2028-02-29");
  });

  test("today and formatDueIn", () => {
    expect(today({ now: new Date("2026-12-10T21:00:00Z") })).toBe("2026-12-11");
    const now = new Date("2026-12-18T09:00:00Z");
    expect(formatDueIn("2026-12-21", { now })).toBe("3 gün sonra");
    expect(formatDueIn("2026-12-13", { now })).toBe("5 gün geçti");
    expect(formatDueIn("2026-12-31", { now })).toBe("13 gün sonra");
    expect(daysBetween(today({ now }), "2026-12-31")).toBe(13);
  });

  test("daysBetween", () => {
    expect(daysBetween("2026-11-10", "2026-12-10")).toBe(30);
    expect(daysBetween("2026-11-10", "2026-11-03")).toBe(-7);
    expect(daysBetween("2028-01-01", "2029-01-01")).toBe(366);
  });

  test("getIsoWeekday", () => {
    expect(getIsoWeekday("2026-11-09")).toBe(1);
    expect(getIsoWeekday("2026-11-15")).toBe(7);
    expect(DAY_NAMES[getIsoWeekday("2026-11-10") - 1]).toBe("Salı");
    expect(getIsoWeekday(Date.UTC(2026, 10, 15, 22, 30))).toBe(1);
    expect(
      getIsoWeekday(Date.UTC(2026, 10, 15, 22, 30), { timeZone: "UTC" })
    ).toBe(7);
  });

  test("getDaysInMonth", () => {
    expect(getDaysInMonth(2026, 2)).toBe(28);
    expect(getDaysInMonth(2028, 2)).toBe(29);
    expect(getDaysInMonth(2100, 2)).toBe(28);
    expect(getDaysInMonth(2026, 4)).toBe(30);
    expect(() => getDaysInMonth(2026, 13)).toThrow(
      new RangeError(
        "getDaysInMonth: expected a month from 1 to 12, received 13"
      )
    );
  });

  test("isTimeOfDay", () => {
    expect(isTimeOfDay("09:30")).toBe(true);
    expect(isTimeOfDay("24:00")).toBe(false);
    expect(isTimeOfDay("9:30")).toBe(false);
    expect(isTimeOfDay("09:30:00")).toBe(false);
    expect(isTimeOfDay(930)).toBe(false);
  });

  test("zonedTimeToInstant", () => {
    expect(zonedTimeToInstant("2026-11-12", "09:00")).toBe(1794463200000);
    expect(zonedTimeToInstant("2026-11-12", "09:00", { timeZone: "UTC" })).toBe(
      1794474000000
    );
    expect(zonedTimeToInstant("2026-11-12", "09:00:42")).toBe(1794463242000);
    expect(formatDateTime(zonedTimeToInstant("2026-11-12", "14:30"))).toBe(
      "12.11.2026 14:30"
    );
    expect(() => zonedTimeToInstant("2026-11-12", "24:00")).toThrow(
      new RangeError(
        'zonedTimeToInstant: expected a time of day like "09:30", received "24:00"'
      )
    );

    const berlin = { timeZone: "Europe/Berlin" };
    expect(
      formatDateTime(zonedTimeToInstant("2026-03-29", "02:30", berlin), berlin)
    ).toBe("29.03.2026 03:30");
    expect(
      instantToZonedTime(
        zonedTimeToInstant("2026-10-25", "02:30", berlin),
        berlin
      ).offset
    ).toBe("+02:00");
  });

  test("instantToZonedTime", () => {
    expect(instantToZonedTime(1794463242125)).toEqual({
      date: "2026-11-12",
      time: "09:00:42",
      millisecond: 125,
      offsetSeconds: 10800,
      offset: "+03:00",
    });
    expect(instantToZonedTime(new Date("2026-11-12T21:00:00Z")).date).toBe(
      "2026-11-13"
    );
    expect(
      instantToZonedTime(new Date("2026-11-12T21:00:00Z"), { timeZone: "UTC" })
        .date
    ).toBe("2026-11-12");
    expect(
      instantToZonedTime(new Date("2026-07-01T09:00:00Z"), {
        timeZone: "Europe/Berlin",
      }).offset
    ).toBe("+02:00");
    expect(
      instantToZonedTime(new Date("2026-11-12T09:00:00Z"), {
        timeZone: "America/New_York",
      }).offset
    ).toBe("-05:00");
  });

  test("formatDateTime", () => {
    expect(formatDateTime(new Date("2026-11-10T11:30:00Z"))).toBe(
      "10.11.2026 14:30"
    );
    expect(
      formatDateTime(new Date("2026-11-10T11:30:00Z"), {
        timeZone: "Europe/Berlin",
      })
    ).toBe("10.11.2026 12:30");
    expect(formatDateTime(new Date("2026-11-10T21:30:00Z"))).toBe(
      "11.11.2026 00:30"
    );
    expect(formatDateTime(0)).toBe("01.01.1970 02:00");
    expect(
      formatDateTime(new Date("2026-12-15T11:05:00Z"), { style: "long" })
    ).toBe("15 Aralık 2026, 14:05");
    expect(
      formatDateTime(new Date("2026-12-15T11:05:00Z"), {
        style: "long",
        comma: false,
      })
    ).toBe("15 Aralık 2026 14:05");
    expect(() => formatDateTime("2026-11-10" as unknown as number)).toThrow(
      new TypeError(
        "formatDateTime: expected a Date or a timestamp in milliseconds, received string"
      )
    );
  });

  test("formatRelativeTime", () => {
    const now = new Date("2026-12-15T11:05:00Z");
    const at = (iso: string): string =>
      formatRelativeTime(new Date(iso), { now });
    expect(at("2026-12-15T11:04:30Z")).toBe("az önce");
    expect(at("2026-12-15T11:00:00Z")).toBe("5 dakika önce");
    expect(at("2026-12-15T08:05:00Z")).toBe("3 saat önce");
    expect(at("2026-12-14T08:00:00Z")).toBe("dün");
    expect(at("2026-12-12T08:00:00Z")).toBe("3 gün önce");
    expect(at("2026-11-06T08:00:00Z")).toBe("6 Kas");
    expect(at("2026-12-15T11:10:00Z")).toBe("5 dakika sonra");
    expect(at("2026-12-14T20:30:00Z")).toBe("14 saat önce");
    expect(
      formatRelativeTime(new Date("2026-11-15T08:00:00Z"), {
        now,
        maxDays: 30,
      })
    ).toBe("30 gün önce");
  });

  test("formatShortDate", () => {
    const now = new Date("2026-12-15T11:05:00Z");
    const at = (iso: string): string => formatShortDate(new Date(iso), { now });
    expect(at("2026-11-06T08:00:00Z")).toBe("6 Kas");
    expect(at("2025-11-06T08:00:00Z")).toBe("6 Kas 2025");
    expect(at("2026-12-31T21:30:00Z")).toBe("1 Oca 2027");
  });

  test("the name lists", () => {
    expect(DAY_NAMES[0]).toBe("Pazartesi");
    expect(MONTH_NAMES[0]).toBe("Ocak");
  });

  test("guide: a daily job at 09:00 in the company's zone", () => {
    const nextRun = (after: number, time: string, timeZone: string): number => {
      let day = instantToZonedTime(after, { timeZone }).date;
      for (;;) {
        const at = zonedTimeToInstant(day, time, { timeZone });
        if (at > after) return at;
        day = addDays(day, 1);
      }
    };

    const berlin = { timeZone: "Europe/Berlin" };
    const first = nextRun(Date.UTC(2026, 2, 28, 12), "09:00", "Europe/Berlin");
    expect(formatDateTime(first, berlin)).toBe("29.03.2026 09:00");
    expect(first - Date.UTC(2026, 2, 28, 8)).toBe(82800000);
  });

  test("migration: the replacements of getDayName and getMonthName", () => {
    const instant = Date.UTC(2026, 10, 15, 22, 30);
    expect(DAY_NAMES[getIsoWeekday(instant) - 1]).toBe("Pazartesi");
    expect(
      MONTH_NAMES[Number(instantToZonedTime(instant).date.slice(5, 7)) - 1]
    ).toBe("Kasım");
  });
});

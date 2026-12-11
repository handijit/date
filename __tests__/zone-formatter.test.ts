import { afterEach, describe, expect, test, vi } from "vitest";

import { MAX_CACHED_FORMATTERS } from "../lib/helpers/zone-formatter.helper";
import type * as ZoneFormatterHelper from "../lib/helpers/zone-formatter.helper";

const ZONES = [
  "Europe/Istanbul",
  "Europe/Berlin",
  "Europe/London",
  "America/New_York",
  "Asia/Tokyo",
  "Asia/Kolkata",
  "Australia/Sydney",
  "Africa/Cairo",
  "America/Sao_Paulo",
];

/** A fresh copy of the helper, so its cache starts empty. */
const loadFreshHelper = async (): Promise<typeof ZoneFormatterHelper> => {
  vi.resetModules();
  return import("../lib/helpers/zone-formatter.helper");
};

describe("getZoneFormatter", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("should build one formatter per zone and reuse it", async () => {
    const { default: getZoneFormatter } = await loadFreshHelper();
    const built = vi.spyOn(Intl, "DateTimeFormat");
    const first = getZoneFormatter("Europe/Berlin", "test");
    expect(getZoneFormatter("Europe/Berlin", "test")).toBe(first);
    expect(built).toHaveBeenCalledTimes(1);
  });

  test("should keep at most eight formatters, dropping the oldest", async () => {
    expect(MAX_CACHED_FORMATTERS).toBe(8);
    const { default: getZoneFormatter } = await loadFreshHelper();
    const built = vi.spyOn(Intl, "DateTimeFormat");
    for (const zone of ZONES.slice(0, 8)) getZoneFormatter(zone, "test");
    expect(built).toHaveBeenCalledTimes(8);

    getZoneFormatter(ZONES[0] as string, "test");
    expect(built).toHaveBeenCalledTimes(8);

    // The ninth zone pushes out the first one, which then has to be built again.
    getZoneFormatter(ZONES[8] as string, "test");
    getZoneFormatter(ZONES[1] as string, "test");
    expect(built).toHaveBeenCalledTimes(9);
    getZoneFormatter(ZONES[0] as string, "test");
    expect(built).toHaveBeenCalledTimes(10);
  });

  test("should not cache an unknown zone", async () => {
    const { default: getZoneFormatter } = await loadFreshHelper();
    const built = vi.spyOn(Intl, "DateTimeFormat");
    for (let i = 0; i < 2; i++) {
      expect(() => getZoneFormatter("Mars/Olympus", "caller")).toThrow(
        new RangeError(
          'caller: unknown time zone "Mars/Olympus", expected an IANA name like "Europe/Istanbul"'
        )
      );
    }
    expect(built).toHaveBeenCalledTimes(2);
  });

  test.each(["", "Z", "Europe/", "UTC+3", "x".repeat(40)])(
    "should refuse %j as a zone",
    async (zone) => {
      const { default: getZoneFormatter } = await loadFreshHelper();
      expect(() => getZoneFormatter(zone, "caller")).toThrow(
        `caller: unknown time zone "${zone.slice(0, 32)}"`
      );
    }
  );

  test("should take the zone names Intl takes, whatever their case", async () => {
    const { default: getZoneFormatter } = await loadFreshHelper();
    const lower = getZoneFormatter("europe/istanbul", "test");
    expect(lower.resolvedOptions().timeZone).toBe("Europe/Istanbul");
  });
});

import { describe, expect, test } from "vitest";

import instantToZonedTime from "../lib/modules/instant-to-zoned-time";
import zonedTimeToInstant from "../lib/modules/zoned-time-to-instant";

describe("1.0.0 (previously @handijit/tr 1.3.2)", () => {
  test("zonedTimeToInstant missed the wall time by the seconds of a local mean time offset", () => {
    // tr 1.3.2 read the offset to the minute: 12:00 in 1850 Istanbul (+01:55:52) came back as
    // an instant that shows 12:00:52, and the moment Berlin's clocks skipped (+00:53:28 →
    // +01:00) landed 28 s past the gap.
    const istanbul = zonedTimeToInstant("1850-01-01", "12:00");
    expect(istanbul).toBe(-3786789352000);
    expect(instantToZonedTime(istanbul).time).toBe("12:00:00");

    const berlin = { timeZone: "Europe/Berlin" };
    const skipped = zonedTimeToInstant("1893-04-01", "00:01", berlin);
    expect(instantToZonedTime(skipped, berlin).time).toBe("00:07:32");

    const withSeconds = zonedTimeToInstant("1850-01-01", "12:00:30");
    expect(instantToZonedTime(withSeconds).time).toBe("12:00:30");
  });

  test("instantToZonedTime gave a fractional millisecond and offset for a fractional timestamp", () => {
    // tr 1.3.2: millisecond 1.5, offsetSeconds -0.0005, offset "-00:00:0.0005".
    expect(instantToZonedTime(1.5, { timeZone: "UTC" })).toEqual({
      date: "1970-01-01",
      time: "00:00:00",
      millisecond: 1,
      offsetSeconds: 0,
      offset: "+00:00",
    });
    // tr 1.3.2: millisecond 999.5 and offset "+00:00:0.9995" for 00:00:00.
    expect(instantToZonedTime(-0.5, { timeZone: "UTC" })).toEqual({
      date: "1970-01-01",
      time: "00:00:00",
      millisecond: 0,
      offsetSeconds: 0,
      offset: "+00:00",
    });
  });
});

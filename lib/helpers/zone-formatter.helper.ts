// Building an Intl.DateTimeFormat costs far more than using one, so they are reused; the cap
// keeps a caller that walks every zone from growing the cache without bound.
const MAX_CACHED_FORMATTERS = 8;
const MAX_ECHOED_LENGTH = 32;

const formatters = /* @__PURE__ */ new Map<string, Intl.DateTimeFormat>();

/**
 * The formatter that moves an instant onto the wall clock of `timeZone`; an unknown zone is a
 * `RangeError` naming the caller.
 */
const getZoneFormatter = (
  timeZone: string,
  source: string
): Intl.DateTimeFormat => {
  const cached = formatters.get(timeZone);
  if (cached !== undefined) return cached;

  let formatter: Intl.DateTimeFormat;
  try {
    // Intl only moves the instant into the zone; the fixed locale, calendar, digits and hour
    // cycle make the parts plain numbers that read the same on every engine.
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone,
      calendar: "gregory",
      numberingSystem: "latn",
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    throw new RangeError(
      `${source}: unknown time zone "${timeZone.slice(0, MAX_ECHOED_LENGTH)}", expected an IANA name like "Europe/Istanbul"`
    );
  }

  if (formatters.size >= MAX_CACHED_FORMATTERS) {
    formatters.delete(formatters.keys().next().value as string);
  }
  formatters.set(timeZone, formatter);
  return formatter;
};

export { MAX_CACHED_FORMATTERS, MAX_ECHOED_LENGTH };
export default getZoneFormatter;

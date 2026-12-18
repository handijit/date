/** Options of every function that reads an instant in a time zone. */
type TimeZoneOptions = {
  /** IANA time zone the instant is read in. Defaults to "Europe/Istanbul". */
  timeZone?: string;
};

/** Options of `formatDateTime`. */
type FormatDateTimeOptions = TimeZoneOptions & {
  /** "short": "15.12.2026 14:05" (the default); "long": "15 Aralık 2026, 14:05". */
  style?: "short" | "long";
  /** Whether the long form has a comma before the time. Defaults to `true`; `false`: "15 Aralık 2026 14:05". */
  comma?: boolean;
};

/** Options of `formatRelativeTime` and `formatShortDate`. */
type RelativeToNowOptions = TimeZoneOptions & {
  /** The moment the instant is compared with: a `Date` or a timestamp in ms. Defaults to `Date.now()`. */
  now?: Date | number;
};

/** Options of `formatRelativeTime`. */
type FormatRelativeTimeOptions = RelativeToNowOptions & {
  /** The most calendar days written as "N gün önce/sonra"; further away is the short date. Defaults to 6. */
  maxDays?: number;
};

/** An instant as the wall clock of a time zone shows it (`instantToZonedTime`). */
type ZonedTime = {
  /** The calendar date, "yyyy-MM-dd": the company's day when the zone is the company's. */
  readonly date: string;
  /** The time of day on the 24-hour clock, "HH:mm:ss". */
  readonly time: string;
  /** The millisecond of the second, 0 to 999. */
  readonly millisecond: number;
  /** How far the wall clock is ahead of UTC at that instant, in seconds (Istanbul: 10800). */
  readonly offsetSeconds: number;
  /** The same offset as "+03:00" ("-05:00" behind UTC; "+01:55:52" when it has seconds). */
  readonly offset: string;
};

/** A day of the proleptic Gregorian calendar (internal). */
type CalendarDate = {
  /** Calendar year, 1 to 9999. */
  year: number;
  /** Month of the year, 1 to 12. */
  month: number;
  /** Day of the month, 1 to 31. */
  day: number;
};

/** A calendar date and the time of day a wall clock shows on it (internal). */
type CalendarDateTime = CalendarDate & {
  /** Hour of the day, 0 to 23. */
  hour: number;
  /** Minute of the hour, 0 to 59. */
  minute: number;
  /** Second of the minute, 0 to 59. */
  second: number;
};

export type {
  CalendarDate,
  CalendarDateTime,
  FormatDateTimeOptions,
  FormatRelativeTimeOptions,
  RelativeToNowOptions,
  TimeZoneOptions,
  ZonedTime,
};

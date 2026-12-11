#!/bin/sh
# The gate measures the source; this measures the tarball a consumer installs. It packs the built
# package, installs the tarball into an empty project and loads it by its published name as an ES
# module and as CommonJS, then runs the calendar arithmetic and a time zone round trip through
# each. Run it after `npm run build`. The package has no dependencies, so no network is needed.
set -e

ROOT="$(pwd)"
TARBALL="$ROOT/$(npm pack --silent | tail -n 1)"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"; rm -f "$TARBALL"' EXIT
cd "$WORK"
npm init -y >/dev/null
npm install --ignore-scripts --no-audit --no-fund --offline --loglevel=error \
  "$TARBALL"

cat > esm.mjs <<'JS'
import { addDays, daysBetween, instantToZonedTime, zonedTimeToInstant } from "@handijitcom/date";

if (addDays("2028-02-28", 1) !== "2028-02-29" || daysBetween("2026-01-01", "2027-01-01") !== 365) {
  throw new Error("ESM: the calendar arithmetic is broken");
}
const at = zonedTimeToInstant("2026-03-29", "02:30", { timeZone: "Europe/Berlin" });
if (instantToZonedTime(at, { timeZone: "Europe/Berlin" }).time !== "03:30:00") {
  throw new Error("ESM: the time zone round trip is broken");
}
console.log("@handijitcom/date: ESM OK");
JS

cat > cjs.cjs <<'JS'
const { DAY_NAMES, formatDateTime, getIsoWeekday } = require("@handijitcom/date");

if (DAY_NAMES[getIsoWeekday("2026-11-10") - 1] !== "Salı") {
  throw new Error("CJS: the weekday is broken");
}
if (formatDateTime(Date.UTC(2026, 10, 10, 21, 30)) !== "11.11.2026 00:30") {
  throw new Error("CJS: formatDateTime is broken");
}
console.log("@handijitcom/date: CJS OK");
JS

node esm.mjs
node cjs.cjs

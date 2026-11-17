// utils/timezone.js

export const DEFAULT_TIMEZONE = 'America/Edmonton'; // Calgary

export const COMMON_TIMEZONES = [
  // 🇨🇦 Canada
  { value: 'America/St_Johns',  label: "St. John's, NL (NST/NDT)",     region: '🇨🇦 Canada' },
  { value: 'America/Halifax',   label: 'Halifax, NS (AST/ADT)',        region: '🇨🇦 Canada' },
  { value: 'America/Toronto',   label: 'Toronto / Ottawa (EST/EDT)',   region: '🇨🇦 Canada' },
  { value: 'America/Montreal',  label: 'Montreal, QC (EST/EDT)',       region: '🇨🇦 Canada' },
  { value: 'America/Winnipeg',  label: 'Winnipeg, MB (CST/CDT)',       region: '🇨🇦 Canada' },
  { value: 'America/Regina',    label: 'Regina, SK (CST, no DST)',     region: '🇨🇦 Canada' },
  { value: 'America/Edmonton',  label: 'Calgary / Edmonton, AB (MST/MDT)', region: '🇨🇦 Canada' },
  { value: 'America/Vancouver', label: 'Vancouver, BC (PST/PDT)',      region: '🇨🇦 Canada' },
  // 🇺🇸 USA
  { value: 'America/New_York',    label: 'New York, NY (EST/EDT)',     region: '🇺🇸 USA' },
  { value: 'America/Chicago',     label: 'Chicago, IL (CST/CDT)',      region: '🇺🇸 USA' },
  { value: 'America/Denver',      label: 'Denver, CO (MST/MDT)',       region: '🇺🇸 USA' },
  { value: 'America/Phoenix',     label: 'Phoenix, AZ (MST, no DST)',  region: '🇺🇸 USA' },
  { value: 'America/Los_Angeles', label: 'Los Angeles, CA (PST/PDT)',  region: '🇺🇸 USA' },
  { value: 'America/Anchorage',   label: 'Anchorage, AK (AKST/AKDT)',  region: '🇺🇸 USA' },
  { value: 'Pacific/Honolulu',    label: 'Honolulu, HI (HST)',         region: '🇺🇸 USA' },
  // 🌎 Mexico
  { value: 'America/Mexico_City', label: 'Mexico City (CST/CDT)',      region: '🌎 Mexico' },
  // 🌍 Europe
  { value: 'Europe/London', label: 'London (GMT/BST)',    region: '🌍 Europe' },
  { value: 'Europe/Paris',  label: 'Paris (CET/CEST)',    region: '🌍 Europe' },
  { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)',   region: '🌍 Europe' },
  // 🌏 Asia
  { value: 'Asia/Dubai',    label: 'Dubai (GST)',         region: '🌏 Asia' },
  { value: 'Asia/Kolkata',  label: 'Mumbai / Delhi (IST)', region: '🌏 Asia' },
  { value: 'Asia/Shanghai', label: 'Shanghai (CST)',      region: '🌏 Asia' },
  { value: 'Asia/Tokyo',    label: 'Tokyo (JST)',         region: '🌏 Asia' },
  // 🇦🇺 Australia
  { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)', region: '🇦🇺 Australia' },
  { value: 'Australia/Perth',  label: 'Perth (AWST)',       region: '🇦🇺 Australia' },
];

/** Returns "YYYY-MM-DD" in the given timezone. */
export const getTodayInTZ = (timezone = DEFAULT_TIMEZONE) => {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().split('T')[0];
  }
};

/** Returns "HH:MM" (24h) in the given timezone. */
export const getCurrentTimeInTZ = (timezone = DEFAULT_TIMEZONE) => {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timezone,
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
  } catch {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
};

/** Formats any Date into a friendly string in the given timezone. */
export const formatDateTimeInTZ = (date, timezone = DEFAULT_TIMEZONE) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    return new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
  } catch {
    return new Date().toLocaleString();
  }
};

/** Timestamp like "2024-11-16-1800" — useful for file names. */
export const getTimestampForFilenameInTZ = (timezone = DEFAULT_TIMEZONE) => {
  const date = getTodayInTZ(timezone);
  const time = getCurrentTimeInTZ(timezone).replace(':', '');
  return `${date}-${time}`;
};
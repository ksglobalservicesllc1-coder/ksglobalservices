export const TIMEZONES = [
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Phoenix",
  "America/Los_Angeles",
  "America/Anchorage",
  "Pacific/Honolulu",
] as const;

export const DEFAULT_TIMEZONE = "America/New_York" as const;

export const TIMEZONE_LABELS: Record<(typeof TIMEZONES)[number], string> = {
  "America/New_York": "Eastern Time (America/New_York)",
  "America/Chicago": "Central Time (America/Chicago)",
  "America/Denver": "Mountain Time (America/Denver)",
  "America/Phoenix": "Arizona Time (America/Phoenix)",
  "America/Los_Angeles": "Pacific Time (America/Los_Angeles)",
  "America/Anchorage": "Alaska Time (America/Anchorage)",
  "Pacific/Honolulu": "Hawaii Time (Pacific/Honolulu)",
};

"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_TIMEZONE } from "@/lib/constants/time-zones";

const emptySubscribe = () => () => {};
const getServerTimeZone = () => DEFAULT_TIMEZONE;
const getClientTimeZone = () =>
  Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE;

interface FormattedDateProps {
  value: string | Date;
  timeZone?: string;
  options?: Intl.DateTimeFormatOptions;
  className?: string;
}

export function FormattedDate({
  value,
  timeZone,
  options,
  className,
}: FormattedDateProps) {
  const browserTz = useSyncExternalStore(
    emptySubscribe,
    getClientTimeZone,
    getServerTimeZone,
  );
  const resolvedTz = timeZone || browserTz;

  const date = value instanceof Date ? value : new Date(value);
  const formatted = date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
    timeZone: resolvedTz,
  });

  return <span className={className}>{formatted}</span>;
}

interface FormattedTimeRangeProps {
  startTime: string | Date;
  endTime?: string | Date;
  timeZone?: string;
  hour2Digit?: boolean;
  className?: string;
}

export function FormattedTimeRange({
  startTime,
  endTime,
  timeZone,
  hour2Digit = false,
  className,
}: FormattedTimeRangeProps) {
  const browserTz = useSyncExternalStore(
    emptySubscribe,
    getClientTimeZone,
    getServerTimeZone,
  );
  const resolvedTz = timeZone || browserTz;

  const hourFormat: "2-digit" | "numeric" = hour2Digit ? "2-digit" : "numeric";
  const start = startTime instanceof Date ? startTime : new Date(startTime);

  const startStr = start.toLocaleTimeString("en-US", {
    hour: hourFormat,
    minute: "2-digit",
    timeZone: resolvedTz,
    ...(endTime ? {} : { timeZoneName: "short" }),
  });

  if (!endTime) {
    return <span className={className}>{startStr}</span>;
  }

  const end = endTime instanceof Date ? endTime : new Date(endTime);
  const endStr = end.toLocaleTimeString("en-US", {
    hour: hourFormat,
    minute: "2-digit",
    timeZone: resolvedTz,
    timeZoneName: "short",
  });

  return (
    <span className={className}>
      {startStr} – {endStr}
    </span>
  );
}

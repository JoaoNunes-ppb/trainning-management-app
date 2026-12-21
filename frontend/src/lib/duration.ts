import type { DurationUnit } from "@/types";

export function durationLabel(unit: DurationUnit): string {
  return unit === "MINUTES" ? "min" : "s";
}

export function durationFromSeconds(seconds: number, unit: DurationUnit): number {
  return unit === "MINUTES" ? seconds / 60 : seconds;
}

// Display only: edit inputs must keep full precision via durationFromSeconds.
export function formatDuration(seconds: number, unit: DurationUnit): string {
  return String(Number(durationFromSeconds(seconds, unit).toFixed(2)));
}

export function durationToSeconds(value: string, unit: DurationUnit): number | null {
  if (!value) return null;
  const seconds = Number(value) * (unit === "MINUTES" ? 60 : 1);
  if (!Number.isFinite(seconds) || seconds < 0 || seconds > 2147483647 ||
      Math.abs(seconds - Math.round(seconds)) > 1e-6) return null;
  return Math.round(seconds);
}

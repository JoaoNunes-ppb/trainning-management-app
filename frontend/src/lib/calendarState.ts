import type { CalendarTimeScale, CalendarViewMode } from "@/types";

export interface CalendarState {
  date: string;
  scale: CalendarTimeScale;
  view: CalendarViewMode;
  athlete?: string;
}

const DEFAULT_SCALE: CalendarTimeScale = "week";
const DEFAULT_VIEW: CalendarViewMode = "myAthletes";

function isCalendarDate(value: string | null): value is string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function formatLocalDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toSearchParams(search: string | URLSearchParams): URLSearchParams {
  if (search instanceof URLSearchParams) return search;
  return new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
}

export function parseCalendarState(
  search: string | URLSearchParams,
  now: Date = new Date(),
): CalendarState {
  const params = toSearchParams(search);
  const date = params.get("date");
  const scale = params.get("scale");
  const view = params.get("view");
  const athlete = params.get("athlete")?.trim();

  return {
    date: isCalendarDate(date) ? date : formatLocalDate(now),
    scale:
      scale === "day" || scale === "week" || scale === "month"
        ? scale
        : DEFAULT_SCALE,
    view:
      view === "myAthletes" || view === "all" || view === "byAthlete"
        ? view
        : DEFAULT_VIEW,
    ...(athlete ? { athlete } : {}),
  };
}

export function serializeCalendarState(
  state: CalendarState,
): URLSearchParams {
  const params = new URLSearchParams({
    date: state.date,
    scale: state.scale,
    view: state.view,
  });

  const athlete = state.athlete?.trim();
  if (athlete) params.set("athlete", athlete);
  return params;
}

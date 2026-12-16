import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import WeeklyCalendar from "@/components/calendar/WeeklyCalendar";
import MonthlyCalendar from "@/components/calendar/MonthlyCalendar";
import DailyCalendar from "@/components/calendar/DailyCalendar";
import { formatDateParam } from "@/lib/dateUtils";
import {
  parseCalendarState,
  serializeCalendarState,
  type CalendarState,
} from "@/lib/calendarState";
import type { CalendarTimeScale } from "@/types";

const timeScales: { value: CalendarTimeScale; label: string }[] = [
  { value: "day", label: "Dia" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mês" },
];

export default function CalendarPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const calendarState = parseCalendarState(searchParams);
  const selectedDate = new Date(`${calendarState.date}T00:00:00`);

  const updateCalendarState = useCallback(
    (updates: Partial<CalendarState>) => {
      const nextSearchParams = new URLSearchParams(searchParams);
      const nextCalendarParams = serializeCalendarState({
        ...calendarState,
        ...updates,
      });

      for (const key of ["date", "scale", "view", "athlete"]) {
        nextSearchParams.delete(key);
      }
      nextCalendarParams.forEach((value, key) =>
        nextSearchParams.set(key, value),
      );

      setSearchParams(nextSearchParams);
    },
    [calendarState, searchParams, setSearchParams],
  );

  const handleMonthDayClick = useCallback(
    (date: Date) => {
      updateCalendarState({ date: formatDateParam(date), scale: "day" });
    },
    [updateCalendarState],
  );

  const handleDateChange = useCallback(
    (date: Date) => updateCalendarState({ date: formatDateParam(date) }),
    [updateCalendarState],
  );

  const filterProps = {
    viewMode: calendarState.view,
    onViewModeChange: (view: CalendarState["view"]) =>
      updateCalendarState({ view }),
    selectedAthleteId: calendarState.athlete,
    onAthleteChange: (athlete: string) =>
      updateCalendarState({ athlete }),
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center rounded-lg border border-border p-0.5 self-start">
        {timeScales.map(({ value, label }) => (
          <Button
            key={value}
            variant={calendarState.scale === value ? "default" : "ghost"}
            size="sm"
            onClick={() => updateCalendarState({ scale: value })}
          >
            {label}
          </Button>
        ))}
      </div>

      {calendarState.scale === "day" && (
        <DailyCalendar
          date={selectedDate}
          onDateChange={handleDateChange}
          {...filterProps}
        />
      )}
      {calendarState.scale === "week" && (
        <WeeklyCalendar
          date={selectedDate}
          onDateChange={handleDateChange}
          {...filterProps}
        />
      )}
      {calendarState.scale === "month" && (
        <MonthlyCalendar
          date={selectedDate}
          onDateChange={handleDateChange}
          onDayClick={handleMonthDayClick}
          {...filterProps}
        />
      )}
    </div>
  );
}

import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import CalendarPage from "../CalendarPage";

vi.mock("@/context/CoachContext", () => ({
  useCoachContext: () => ({ activeCoach: null }),
}));

vi.mock("@/hooks/useCalendar", () => ({
  useCalendarWorkouts: () => ({ data: [], isLoading: false }),
}));

vi.mock("@/hooks/useWorkouts", () => ({
  useCopyWorkout: () => ({ mutate: vi.fn() }),
}));

vi.mock("@/hooks/useAthletes", () => ({
  useAthletes: () => ({ data: [] }),
}));

vi.mock("@/components/workout/WorkoutForm", () => ({
  WorkoutForm: ({ open }: { open: boolean }) =>
    open ? <div role="dialog">Create workout</div> : null,
}));

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{location.search}</output>;
}

function renderCalendar(search: string) {
  return render(
    <MemoryRouter initialEntries={[`/calendar${search}`]}>
      <LocationDisplay />
      <CalendarPage />
    </MemoryRouter>,
  );
}

function currentParams() {
  return new URLSearchParams(screen.getByTestId("location").textContent ?? "");
}

describe("CalendarPage URL state", () => {
  it.each([
    ["day", /dezembro 16, 2026/i],
    ["week", /dez 14/i],
    ["month", /dezembro 2026/i],
  ] as const)("shows December 2026 in %s scale", (scale, heading) => {
    renderCalendar(`?date=2026-12-16&scale=${scale}&view=all`);

    expect(screen.getByRole("heading", { name: heading })).toBeTruthy();
  });

  it.each([
    ["day", "2026-12-17"],
    ["week", "2026-12-23"],
    ["month", "2027-01-16"],
  ] as const)("writes %s navigation to the shared date parameter", (scale, date) => {
    renderCalendar(`?date=2026-12-16&scale=${scale}&view=all`);

    const arrowButtons = screen.getAllByRole("button").filter((button) => {
      return !button.textContent?.trim();
    });
    fireEvent.click(arrowButtons[1]);

    expect(currentParams().get("date")).toBe(date);
  });

  it("retains the athlete parameter when changing away from byAthlete", () => {
    renderCalendar(
      "?date=2026-12-16&scale=week&view=byAthlete&athlete=athlete-42",
    );

    fireEvent.click(screen.getByRole("button", { name: "Todos os Atletas" }));

    expect(currentParams().get("view")).toBe("all");
    expect(currentParams().get("athlete")).toBe("athlete-42");
  });

  it("does not change URL state when opening the create workout dialog", () => {
    const search = "?date=2026-12-16&scale=week&view=all";
    renderCalendar(search);

    fireEvent.click(screen.getByRole("button", { name: "Novo Treino" }));

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByTestId("location").textContent).toBe(search);
  });
});

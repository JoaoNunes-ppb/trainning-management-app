import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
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
  useAthletes: () => ({
    data: [
      {
        id: "athlete-42",
        name: "Alex Athlete",
        coachId: "coach-1",
        coachName: "Coach One",
        email: "alex@example.com",
      },
    ],
  }),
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
    ["day", "Próximo dia", "2026-12-17"],
    ["week", "Próxima semana", "2026-12-23"],
    ["month", "Próximo mês", "2027-01-16"],
  ] as const)("writes %s navigation to the shared date parameter", (scale, nextLabel, date) => {
    renderCalendar(`?date=2026-12-16&scale=${scale}&view=all`);

    fireEvent.click(screen.getByRole("button", { name: nextLabel }));

    expect(currentParams().get("date")).toBe(date);
  });

  it.each([
    ["day", "Dia anterior", "2026-12-15"],
    ["week", "Semana anterior", "2026-12-09"],
    ["month", "Mês anterior", "2026-11-16"],
  ] as const)("writes %s previous navigation to the shared date parameter", (scale, previousLabel, date) => {
    renderCalendar(`?date=2026-12-16&scale=${scale}&view=all`);

    fireEvent.click(screen.getByRole("button", { name: previousLabel }));

    expect(currentParams().get("date")).toBe(date);
  });

  it("preserves unrelated search parameters when navigating dates", () => {
    renderCalendar("?date=2026-12-16&scale=week&view=all&source=dashboard");

    fireEvent.click(screen.getByRole("button", { name: "Próxima semana" }));

    expect(currentParams().get("date")).toBe("2026-12-23");
    expect(currentParams().get("source")).toBe("dashboard");
  });

  it("retains the athlete parameter when changing away from byAthlete", () => {
    renderCalendar(
      "?date=2026-12-16&scale=week&view=byAthlete&athlete=athlete-42",
    );

    fireEvent.click(screen.getByRole("button", { name: "Todos os Atletas" }));

    expect(currentParams().get("view")).toBe("all");
    expect(currentParams().get("athlete")).toBe("athlete-42");
  });

  it("sets the selected athlete and preserves unrelated search parameters", async () => {
    const user = userEvent.setup();
    renderCalendar(
      "?date=2026-12-16&scale=week&view=byAthlete&source=dashboard",
    );

    await user.click(
      screen.getByRole("combobox", { name: "Selecionar atleta" }),
    );
    await user.click(
      await screen.findByRole("option", {
        name: "Alex Athlete (Coach One)",
      }),
    );

    expect(currentParams().get("view")).toBe("byAthlete");
    expect(currentParams().get("athlete")).toBe("athlete-42");
    expect(currentParams().get("source")).toBe("dashboard");
  });

  it("does not change URL state when opening the create workout dialog", () => {
    const search = "?date=2026-12-16&scale=week&view=all";
    renderCalendar(search);

    fireEvent.click(screen.getByRole("button", { name: "Novo Treino" }));

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByTestId("location").textContent).toBe(search);
  });
});

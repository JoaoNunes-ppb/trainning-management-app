import { fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkoutHeader } from "../WorkoutHeader";
import type { WorkoutDetail } from "@/types";

const { deleteMutate } = vi.hoisted(() => ({
  deleteMutate: vi.fn(),
}));

vi.mock("@/hooks/useWorkouts", () => ({
  useUpdateWorkout: () => ({ mutate: vi.fn(), isPending: false }),
  useDeleteWorkout: () => ({ mutate: deleteMutate, isPending: false }),
  useUpdateWorkoutStatus: () => ({ mutate: vi.fn(), isPending: false }),
  useCopyWorkout: () => ({ mutate: vi.fn(), isPending: false }),
}));

vi.mock("@/hooks/useAthletes", () => ({
  useAthletes: () => ({ data: [] }),
}));

const workout: WorkoutDetail = {
  id: "workout-42",
  athleteId: "athlete-1",
  athleteName: "Alex Athlete",
  coachId: "coach-1",
  coachName: "Coach One",
  label: "Strength session",
  date: "2026-12-16",
  notes: null,
  exercises: [],
  status: "PENDING",
  scheduledTime: null,
};

function LocationDisplay() {
  const location = useLocation();
  return (
    <output data-testid="location">
      {JSON.stringify({ pathname: location.pathname, search: location.search })}
    </output>
  );
}

function renderHeader(returnTo?: unknown) {
  const state = returnTo === undefined ? null : { returnTo };
  return render(
    <MemoryRouter
      initialEntries={[{ pathname: "/workouts/workout-42", state }]}
    >
      <WorkoutHeader workout={workout} />
      <LocationDisplay />
    </MemoryRouter>,
  );
}

function currentLocation() {
  return JSON.parse(screen.getByTestId("location").textContent ?? "{}");
}

describe("WorkoutHeader return navigation", () => {
  beforeEach(() => {
    deleteMutate.mockReset();
  });

  it("returns to the internal calendar URL from the back action", () => {
    renderHeader("/calendar?date=2026-12-16&scale=week&view=all");

    fireEvent.click(screen.getByRole("button", { name: "Voltar ao Calendário" }));

    expect(currentLocation()).toEqual({
      pathname: "/calendar",
      search: "?date=2026-12-16&scale=week&view=all",
    });
  });

  it.each([
    ["missing destination", undefined],
    ["external destination", "https://evil.example/"],
    ["protocol-relative destination", "//evil.example/"],
  ])("falls back to the root for a %s in the back action", (_description, returnTo) => {
    renderHeader(returnTo);

    fireEvent.click(screen.getByRole("button", { name: "Voltar ao Calendário" }));

    expect(currentLocation()).toEqual({ pathname: "/", search: "" });
  });

  it("returns to the internal calendar URL after successful deletion", () => {
    deleteMutate.mockImplementation((_id, { onSuccess }) => onSuccess());
    renderHeader("/calendar?date=2026-12-16&scale=week&view=all");

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }),
    );

    expect(currentLocation()).toEqual({
      pathname: "/calendar",
      search: "?date=2026-12-16&scale=week&view=all",
    });
  });

  it("falls back to the root after deletion when the return URL is unsafe", () => {
    deleteMutate.mockImplementation((_id, { onSuccess }) => onSuccess());
    renderHeader("//evil.example/redirect");

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }),
    );

    expect(currentLocation()).toEqual({ pathname: "/", search: "" });
  });

  it("falls back to the root after deletion with an absolute external return URL", () => {
    deleteMutate.mockImplementation((_id, { onSuccess }) => onSuccess());
    renderHeader("https://evil.example");

    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Eliminar" }),
    );

    expect(currentLocation()).toEqual({ pathname: "/", search: "" });
  });
});

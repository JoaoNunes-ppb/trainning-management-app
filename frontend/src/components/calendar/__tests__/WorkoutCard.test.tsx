import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import WorkoutCard from "../WorkoutCard";
import type { WorkoutSummary } from "@/types";

const workout: WorkoutSummary = {
  id: "workout-42",
  athleteId: "athlete-1",
  athleteName: "Alex Athlete",
  coachId: "coach-1",
  coachName: "Coach One",
  label: "Strength session",
  date: "2026-12-16",
  notes: null,
  exerciseCount: 0,
  hasResults: false,
  status: "PENDING",
  scheduledTime: null,
};

function LocationDisplay() {
  const location = useLocation();
  return (
    <output data-testid="location">
      {JSON.stringify({ pathname: location.pathname, state: location.state })}
    </output>
  );
}

describe("WorkoutCard navigation", () => {
  it("keeps the current pathname and query string as the return destination", () => {
    render(
      <MemoryRouter
        initialEntries={["/calendar?date=2026-12-16&scale=week&view=all"]}
      >
        <WorkoutCard workout={workout} />
        <LocationDisplay />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText("Strength session"));

    expect(JSON.parse(screen.getByTestId("location").textContent ?? "{}")).toEqual({
      pathname: "/workouts/workout-42",
      state: {
        returnTo: "/calendar?date=2026-12-16&scale=week&view=all",
      },
    });
  });
});

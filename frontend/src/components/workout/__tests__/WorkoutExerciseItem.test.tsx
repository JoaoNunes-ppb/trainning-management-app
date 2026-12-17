import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WorkoutExerciseItem } from "../WorkoutExerciseItem";
import {
  useDeleteExercise,
  useUpdateExercise,
} from "@/hooks/useWorkoutExercises";
import type { Exercise, WorkoutExerciseDetail } from "@/types";

vi.mock("@/hooks/useWorkoutExercises");

const exercise: Exercise = {
  id: "exercise-1",
  name: "Agachamento",
  description: null,
  hasSets: false,
  hasReps: false,
  hasWeight: true,
  hasDistance: false,
  hasTime: false,
  durationUnit: "SECONDS",
  modality: "LIVRE",
  kineoType: null,
};

const workoutExercise: WorkoutExerciseDetail = {
  id: "workout-exercise-1",
  exerciseId: exercise.id,
  exerciseName: exercise.name,
  orderIndex: 0,
  notes: null,
  setsExpected: null,
  repsExpected: null,
  weightExpected: 80,
  distanceExpected: null,
  timeExpected: null,
  concentricLoad: null,
  eccentricLoad: null,
  isometricLoad: null,
  exercise,
  result: {
    id: "result-1",
    sets: null,
    reps: null,
    weight: 75,
    distance: null,
    time: null,
    notes: null,
    concentricLoad: null,
    eccentricLoad: null,
    isometricLoad: null,
  },
};

describe("WorkoutExerciseItem", () => {
  beforeEach(() => {
    vi.mocked(useUpdateExercise).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useUpdateExercise>);
    vi.mocked(useDeleteExercise).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useDeleteExercise>);
  });

  it("shows a historical result once and keeps plan editing available", () => {
    render(
      <WorkoutExerciseItem
        workoutExercise={workoutExercise}
        workoutId="workout-1"
      />,
    );

    expect(screen.getByText("75 kg")).toBeTruthy();
    expect(screen.queryByText("80 kg")).toBeNull();
    expect(screen.queryByText("Previsto:")).toBeNull();
    expect(screen.queryByText("Realizado:")).toBeNull();
    expect(screen.queryByRole("button", { name: /Registar Resultados/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Editar valores previstos" }));
    expect(screen.getByLabelText("Peso (kg)")).toBeTruthy();
  });

  it("uses planned values once when there is no historical result", () => {
    render(
      <WorkoutExerciseItem
        workoutExercise={{ ...workoutExercise, result: null }}
        workoutId="workout-1"
      />,
    );

    expect(screen.getByText("80 kg")).toBeTruthy();
    expect(screen.queryByText("Previsto:")).toBeNull();
    expect(screen.queryByText("Realizado:")).toBeNull();
    expect(screen.queryByRole("button", { name: /Registar Resultados/ })).toBeNull();
  });
});

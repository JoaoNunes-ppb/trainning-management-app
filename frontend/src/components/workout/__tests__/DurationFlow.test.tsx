import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { WorkoutExerciseItem } from "../WorkoutExerciseItem";
import type { WorkoutExerciseDetail } from "@/types";

const { update, saveResult } = vi.hoisted(() => ({ update: vi.fn(), saveResult: vi.fn() }));
vi.mock("@/hooks/useWorkoutExercises", () => ({
  useUpdateExercise: () => ({ mutate: update }),
  useDeleteExercise: () => ({ mutate: vi.fn() }),
}));
vi.mock("@/hooks/useExerciseResults", () => ({
  useUpsertResult: () => ({ mutate: saveResult }),
  useDeleteResult: () => ({ mutate: vi.fn() }),
}));

describe("workout duration", () => {
  it("displays and edits planned and recorded minutes without changing seconds", () => {
    const workoutExercise: WorkoutExerciseDetail = {
      id: "we-1", exerciseId: "ex-1", exerciseName: "Bicicleta", orderIndex: 0,
      notes: null, setsExpected: null, repsExpected: null, weightExpected: null,
      distanceExpected: null, timeExpected: 120, concentricLoad: null, eccentricLoad: null,
      isometricLoad: null,
      exercise: { id: "ex-1", name: "Bicicleta", description: null, hasSets: false,
        hasReps: false, hasWeight: false, hasDistance: false, hasTime: true,
        durationUnit: "MINUTES", modality: "LIVRE", kineoType: null },
      result: { id: "r-1", sets: null, reps: null, weight: null, distance: null,
        time: 121, notes: null, concentricLoad: null, eccentricLoad: null, isometricLoad: null },
    };
    const { container } = render(<WorkoutExerciseItem workoutExercise={workoutExercise} workoutId="w-1" />);
    expect(screen.getAllByText(/^2 min$/).length).toBe(1);
    expect(screen.getAllByText(/^2\.02 min$/).length).toBe(1);

    fireEvent.click(screen.getByText("Editar Resultados"));
    expect((screen.getByLabelText("Tempo Realizado (min)") as HTMLInputElement).value).toBe(String(121 / 60));
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(saveResult).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ time: 121 }),
    }), expect.anything());

    const editButton = container.querySelector("svg.lucide-pencil")?.closest("button");
    expect(editButton).not.toBeNull();
    fireEvent.click(editButton!);
    const dialog = screen.getByRole("dialog");
    expect((within(dialog).getByLabelText("Tempo (min)") as HTMLInputElement).value).toBe("2");
    fireEvent.click(within(dialog).getByRole("button", { name: "Guardar Alterações" }));
    expect(update).toHaveBeenCalledWith(expect.objectContaining({ timeExpected: 120 }), expect.anything());
  });
});

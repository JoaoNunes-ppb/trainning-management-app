import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AddExerciseDialog } from "../AddExerciseDialog";
import { WorkoutExerciseItem } from "../WorkoutExerciseItem";
import { ResultLogger } from "@/components/result/ResultLogger";
import { useExercises } from "@/hooks/useExercises";
import {
  useAddExercise,
  useDeleteExercise,
  useUpdateExercise,
} from "@/hooks/useWorkoutExercises";
import { useDeleteResult, useUpsertResult } from "@/hooks/useExerciseResults";
import type { Exercise, WorkoutExerciseDetail } from "@/types";

vi.mock("@/hooks/useExercises");
vi.mock("@/hooks/useWorkoutExercises");
vi.mock("@/hooks/useExerciseResults");
vi.mock("@/components/ui/select", () => ({
  Select: ({
    value,
    onValueChange,
    children,
  }: {
    value?: string;
    onValueChange: (value: string) => void;
    children: ReactNode;
  }) => (
    <select
      aria-label="Exercício"
      value={value ?? ""}
      onChange={(event) => onValueChange(event.target.value)}
    >
      {children}
    </select>
  ),
  SelectContent: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectItem: ({
    value,
    children,
  }: {
    value: string;
    children: ReactNode;
  }) => <option value={value}>{children}</option>,
  SelectTrigger: ({ children }: { children: ReactNode }) => <>{children}</>,
  SelectValue: () => null,
}));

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

const kineoExercise: Exercise = {
  ...exercise,
  id: "kineo-exercise-1",
  name: "Kineo",
  modality: "KINEO",
  kineoType: "ISOTONICO",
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
  result: null,
};

describe("decimal load forms", () => {
  const addMutate = vi.fn();
  const updateMutate = vi.fn();
  const upsertMutate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useExercises).mockReturnValue({
      data: [exercise],
    } as ReturnType<typeof useExercises>);
    vi.mocked(useAddExercise).mockReturnValue({
      mutate: addMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useAddExercise>);
    vi.mocked(useUpdateExercise).mockReturnValue({
      mutate: updateMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useUpdateExercise>);
    vi.mocked(useDeleteExercise).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useDeleteExercise>);
    vi.mocked(useUpsertResult).mockReturnValue({
      mutate: upsertMutate,
      isPending: false,
    } as unknown as ReturnType<typeof useUpsertResult>);
    vi.mocked(useDeleteResult).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
    } as unknown as ReturnType<typeof useDeleteResult>);
  });

  it("submits a comma decimal as a numeric planned load", async () => {
    const user = userEvent.setup();
    render(
      <AddExerciseDialog
        open
        onOpenChange={vi.fn()}
        workoutId="workout-1"
        currentExerciseCount={0}
      />,
    );

    await user.selectOptions(screen.getByLabelText("Exercício"), exercise.id);
    await user.type(screen.getByLabelText("Peso (kg)"), "14,5");
    await user.click(screen.getByRole("button", { name: "Adicionar Exercício" }));

    await waitFor(() => {
      expect(addMutate).toHaveBeenCalledWith(
        expect.objectContaining({ weightExpected: 14.5 }),
        expect.any(Object),
      );
    });
  });

  it("rejects a planned load with more than two decimal places", async () => {
    const user = userEvent.setup();
    render(
      <AddExerciseDialog
        open
        onOpenChange={vi.fn()}
        workoutId="workout-1"
        currentExerciseCount={0}
      />,
    );

    await user.selectOptions(screen.getByLabelText("Exercício"), exercise.id);
    await user.type(screen.getByLabelText("Peso (kg)"), "14,555");
    await user.click(screen.getByRole("button", { name: "Adicionar Exercício" }));

    expect(await screen.findByText(/duas casas decimais/i)).toBeTruthy();
    expect(addMutate).not.toHaveBeenCalled();
  });

  it("does not treat whitespace as a required Kineo load", async () => {
    const user = userEvent.setup();
    vi.mocked(useExercises).mockReturnValue({
      data: [kineoExercise],
    } as ReturnType<typeof useExercises>);
    render(
      <AddExerciseDialog
        open
        onOpenChange={vi.fn()}
        workoutId="workout-1"
        currentExerciseCount={0}
      />,
    );

    await user.selectOptions(screen.getByLabelText("Exercício"), kineoExercise.id);
    fireEvent.change(screen.getByLabelText("Carga Concêntrica (Kg) *"), {
      target: { value: " " },
    });
    fireEvent.change(screen.getByLabelText("Carga Excêntrica (Kg) *"), {
      target: { value: "60" },
    });
    await user.click(screen.getByRole("button", { name: "Adicionar Exercício" }));

    expect(await screen.findByText("Cargas concêntrica e excêntrica são obrigatórias.")).toBeTruthy();
    expect(addMutate).not.toHaveBeenCalled();
  });

  it("submits a comma decimal as a numeric result load", async () => {
    const user = userEvent.setup();
    render(<ResultLogger workoutExercise={workoutExercise} workoutId="workout-1" />);

    await user.click(screen.getByRole("button", { name: "Registar Resultados" }));
    await user.type(screen.getByLabelText("Peso Realizado (kg)"), "14,5");
    await user.click(screen.getByRole("button", { name: "Guardar" }));

    await waitFor(() => {
      expect(upsertMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ weight: 14.5 }),
        }),
        expect.any(Object),
      );
    });
  });

  it("preserves two decimal places when editing a planned load", async () => {
    const user = userEvent.setup();
    render(
      <WorkoutExerciseItem
        workoutExercise={workoutExercise}
        workoutId="workout-1"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Editar valores previstos" }));
    const weightInput = screen.getByLabelText("Peso (kg)");
    await user.clear(weightInput);
    await user.type(weightInput, "14,59");
    await user.click(screen.getByRole("button", { name: "Guardar Alterações" }));

    await waitFor(() => {
      expect(updateMutate).toHaveBeenCalledWith(
        expect.objectContaining({ weightExpected: 14.59 }),
        expect.any(Object),
      );
    });
  });

  it("rejects negative result loads", async () => {
    render(<ResultLogger workoutExercise={workoutExercise} workoutId="workout-1" />);

    fireEvent.click(screen.getByRole("button", { name: "Registar Resultados" }));
    fireEvent.change(screen.getByLabelText("Peso Realizado (kg)"), {
      target: { value: "-1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText(/carga deve ser um número não negativo/i)).toBeTruthy();
    expect(upsertMutate).not.toHaveBeenCalled();
  });
});

export interface Coach {
  id: string;
  name: string;
}

export interface Athlete {
  id: string;
  name: string;
  dateOfBirth: string | null;
  coachId: string;
  coachName: string;
  notes: string | null;
  email: string;
  weightKg: number | null;
  heightCm: number | null;
}

export type Modality = "LIVRE" | "KINEO" | "VALD";
export type DurationUnit = "SECONDS" | "MINUTES";
export type KineoType = "ISOTONICO" | "ISOMETRICO" | "ISOCINETICO" | "ELASTICO" | "VISCOSO" | "VLC";

export interface Exercise {
  id: string;
  name: string;
  description: string | null;
  hasSets: boolean;
  hasReps: boolean;
  hasWeight: boolean;
  hasDistance: boolean;
  hasTime: boolean;
  durationUnit: DurationUnit;
  modality: Modality;
  kineoType: KineoType | null;
}

export interface WorkoutSummary {
  id: string;
  athleteId: string;
  athleteName: string;
  coachId: string;
  coachName: string;
  label: string;
  date: string;
  notes: string | null;
  exerciseCount: number;
  hasResults: boolean;
  status: WorkoutStatus;
  scheduledTime: string | null;
}

export interface WorkoutDetail {
  id: string;
  athleteId: string;
  athleteName: string;
  coachId: string;
  coachName: string;
  label: string;
  date: string;
  notes: string | null;
  exercises: WorkoutExerciseDetail[];
  status: WorkoutStatus;
  scheduledTime: string | null;
}

export interface WorkoutExerciseDetail {
  id: string;
  exerciseId: string;
  exerciseName: string;
  orderIndex: number;
  notes: string | null;
  setsExpected: number | null;
  repsExpected: number | null;
  weightExpected: number | null;
  distanceExpected: number | null;
  timeExpected: number | null;
  concentricLoad: number | null;
  eccentricLoad: number | null;
  isometricLoad: number | null;
  exercise: Exercise;
  result: ExerciseResult | null;
}

export interface ExerciseResult {
  id: string;
  sets: number | null;
  reps: number | null;
  weight: number | null;
  distance: number | null;
  time: number | null;
  notes: string | null;
  concentricLoad: number | null;
  eccentricLoad: number | null;
  isometricLoad: number | null;
}

export type WorkoutStatus = "PENDING" | "COMPLETED" | "MISSED";

export type CalendarViewMode = "myAthletes" | "all" | "byAthlete";

export type CalendarTimeScale = "day" | "week" | "month";

export interface AthleteProgressResponse {
  athlete: Athlete;
  stats: ProgressStats;
  workouts: WorkoutProgressItem[];
}

export interface ProgressStats {
  totalWorkouts: number;
  completedCount: number;
  missedCount: number;
  pendingCount: number;
  completionRate: number;
}

export interface WorkoutProgressItem {
  id: string;
  label: string;
  date: string;
  scheduledTime: string | null;
  status: WorkoutStatus;
  notes: string | null;
  exercises: ExerciseProgressItem[];
}

export interface ExerciseProgressItem {
  exerciseId: string;
  exerciseName: string;
  modality: string | null;
  kineoType: string | null;
  setsExpected: number | null;
  repsExpected: number | null;
  weightExpected: number | null;
  distanceExpected: number | null;
  timeExpected: number | null;
  concentricLoadExpected: number | null;
  eccentricLoadExpected: number | null;
  isometricLoadExpected: number | null;
  setsActual: number | null;
  repsActual: number | null;
  weightActual: number | null;
  distanceActual: number | null;
  timeActual: number | null;
  concentricLoadActual: number | null;
  eccentricLoadActual: number | null;
  isometricLoadActual: number | null;
  hasResult: boolean;
}

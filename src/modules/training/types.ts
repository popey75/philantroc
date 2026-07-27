import type {
  ObjectifPrincipal,
  Niveau,
  LieuEntrainement,
  Difficulte,
  ProgramStatus,
} from "@/types/database.types";

export interface TrainingProgram {
  id: string;
  userId: string;
  nom: string;
  objectif: ObjectifPrincipal;
  status: ProgramStatus;
  createdAt: string;
}

export interface TrainingSession {
  id: string;
  programId: string;
  nom: string;
  objectifSeance: string | null;
  ordre: number;
  semaine: number;
}

export interface ProgramGeneratorInput {
  niveau: Niveau;
  objectif: ObjectifPrincipal;
  seancesSemaine: number;
  dureeSeanceMin: number;
  lieu: LieuEntrainement;
  equipement: string[];
}

/**
 * V1 : sélection par règles parmi des templates prédéfinis.
 * Interface conçue pour être remplacée par une génération IA plus tard
 * sans changer les appelants.
 */
export interface ProgramGenerator {
  generate(userId: string, input: ProgramGeneratorInput): Promise<TrainingProgram>;
}

export interface PrescribedExercise {
  sessionExerciseId: string;
  exerciseId: string;
  nom: string;
  description: string | null;
  groupeMusculaire: string | null;
  equipementRequis: string[];
  illustrationUrl: string | null;
  musclePrincipal: string | null;
  musclesSecondaires: string[];
  instructions: string[];
  conseils: string[];
  series: number;
  repetitions: number;
  tempsReposSec: number;
  ordre: number;
}

export interface SessionWithExercises {
  session: TrainingSession;
  exercises: PrescribedExercise[];
}

export interface SessionFeedbackInput {
  difficulte: Difficulte;
  energie: number;
  douleur: string | null;
  commentaire: string | null;
  /** session_exercise.id des exercices pour lesquels une douleur/gêne a été signalée. */
  painSessionExerciseIds: string[];
}

export interface SetResultInput {
  sessionExerciseId: string;
  serieNumero: number;
  termine: boolean;
  repetitionsRealisees: number | null;
  poidsKg: number | null;
}

/**
 * V1 : règles simples (plafond/plancher ±30% autour de la prescription de départ,
 * garde-fou douleur par exercice). Interface conçue pour être remplacée par une
 * adaptation IA plus tard sans changer les appelants.
 */
export interface SessionAdapter {
  adapt(
    sessionLogId: string,
    feedback: SessionFeedbackInput,
    completionRate: number
  ): Promise<void>;
}

export type Difficulte = "facile" | "correcte" | "difficile" | "tres_difficile";

export interface SessionLog {
  id: string;
  userId: string;
  sessionId: string;
  date: string;
  difficulte: Difficulte;
  energie: number;
  douleur: string | null;
  commentaire: string | null;
  statut: "en_cours" | "termine";
}

export interface SetLog {
  id: string;
  sessionLogId: string;
  sessionExerciseId: string;
  serieNumero: number;
  repetitionsRealisees: number;
  poidsKg: number | null;
  termine: boolean;
}

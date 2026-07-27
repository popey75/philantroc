export interface Exercise {
  id: string;
  nom: string;
  groupeMusculaire: string;
  equipementRequis: string[];
  description: string;
  videoUrl: string | null;
}

export interface SessionExercise {
  id: string;
  sessionId: string;
  exerciseId: string;
  series: number;
  repetitions: number;
  tempsReposSec: number;
  ordre: number;
}

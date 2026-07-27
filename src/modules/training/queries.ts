import { createClient } from "@/lib/supabase/server";
import type { PrescribedExercise, SessionWithExercises, TrainingProgram } from "./types";

export async function getActiveProgram(userId: string): Promise<TrainingProgram | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("training_programs")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "actif")
    .maybeSingle();

  if (!data) return null;

  return {
    id: data.id,
    userId: data.user_id,
    nom: data.nom,
    objectif: data.objectif,
    status: data.status,
    createdAt: data.created_at,
  };
}

export async function getProgramSessions(programId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("program_id", programId)
    .order("ordre", { ascending: true });

  return data ?? [];
}

export async function getCompletedSessionCount(programId: string): Promise<number> {
  const supabase = await createClient();
  const { data: sessions } = await supabase
    .from("training_sessions")
    .select("id")
    .eq("program_id", programId);

  const sessionIds = (sessions ?? []).map((s) => s.id);
  if (sessionIds.length === 0) return 0;

  const { count } = await supabase
    .from("session_logs")
    .select("id", { count: "exact", head: true })
    .in("session_id", sessionIds)
    .eq("statut", "termine");

  return count ?? 0;
}

/** Détermine la séance du jour : rotation sur les séances du programme actif. */
export async function getNextSession(userId: string) {
  const program = await getActiveProgram(userId);
  if (!program) return null;

  const sessions = await getProgramSessions(program.id);
  if (sessions.length === 0) return null;

  const completedCount = await getCompletedSessionCount(program.id);
  const index = completedCount % sessions.length;

  return { program, session: sessions[index] };
}

export async function getSessionWithExercises(sessionId: string): Promise<SessionWithExercises | null> {
  const supabase = await createClient();

  const { data: session } = await supabase
    .from("training_sessions")
    .select("*")
    .eq("id", sessionId)
    .maybeSingle();

  if (!session) return null;

  const { data: sessionExercises } = await supabase
    .from("session_exercises")
    .select("*")
    .eq("session_id", sessionId)
    .order("ordre", { ascending: true });

  const exerciseIds = (sessionExercises ?? []).map((se) => se.exercise_id);
  const { data: exerciseRows } =
    exerciseIds.length > 0
      ? await supabase.from("exercises").select("*").in("id", exerciseIds)
      : { data: [] };
  const exerciseById = new Map((exerciseRows ?? []).map((ex) => [ex.id, ex]));

  const exercises: PrescribedExercise[] = (sessionExercises ?? []).map((se) => {
    const exercise = exerciseById.get(se.exercise_id);
    return {
      sessionExerciseId: se.id,
      exerciseId: se.exercise_id,
      nom: exercise?.nom ?? "Exercice",
      description: exercise?.description ?? null,
      groupeMusculaire: exercise?.groupe_musculaire ?? null,
      equipementRequis: exercise?.equipement_requis ?? [],
      illustrationUrl: exercise?.illustration_url ?? null,
      musclePrincipal: exercise?.muscle_principal ?? null,
      musclesSecondaires: exercise?.muscles_secondaires ?? [],
      instructions: exercise?.instructions ?? [],
      conseils: exercise?.conseils ?? [],
      series: se.series,
      repetitions: se.repetitions,
      tempsReposSec: se.temps_repos_sec,
      ordre: se.ordre,
    };
  });

  return {
    session: {
      id: session.id,
      programId: session.program_id,
      nom: session.nom,
      objectifSeance: session.objectif_seance,
      ordre: session.ordre,
      semaine: session.semaine,
    },
    exercises,
  };
}

export async function getCompletedSessionLogs(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("session_logs")
    .select("id, date")
    .eq("user_id", userId)
    .eq("statut", "termine");

  return data ?? [];
}

export async function getInProgressSessionLog(userId: string, sessionId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("session_logs")
    .select("*")
    .eq("user_id", userId)
    .eq("session_id", sessionId)
    .eq("statut", "en_cours")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RuleBasedSessionAdapter } from "./adapter";
import { getInProgressSessionLog } from "./queries";
import type { SessionFeedbackInput, SetResultInput } from "./types";

export async function startSession(sessionId: string): Promise<string> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const existing = await getInProgressSessionLog(user.id, sessionId);
  if (existing) return existing.id;

  const { data, error } = await supabase
    .from("session_logs")
    .insert({ user_id: user.id, session_id: sessionId, statut: "en_cours" })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Impossible de démarrer la séance.");
  }

  return data.id;
}

export async function completeSession(
  sessionLogId: string,
  setResults: SetResultInput[],
  feedback: SessionFeedbackInput
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  if (setResults.length > 0) {
    const { error: setError } = await supabase.from("set_logs").insert(
      setResults.map((s) => ({
        session_log_id: sessionLogId,
        session_exercise_id: s.sessionExerciseId,
        serie_numero: s.serieNumero,
        repetitions_realisees: s.repetitionsRealisees,
        poids_kg: s.poidsKg,
        termine: s.termine,
      }))
    );
    if (setError) return { error: setError.message };
  }

  if (feedback.painSessionExerciseIds.length > 0) {
    const { error: painError } = await supabase.from("session_exercise_feedback").insert(
      feedback.painSessionExerciseIds.map((sessionExerciseId) => ({
        session_log_id: sessionLogId,
        session_exercise_id: sessionExerciseId,
        douleur: true,
      }))
    );
    if (painError) return { error: painError.message };
  }

  const { error: logError } = await supabase
    .from("session_logs")
    .update({
      difficulte: feedback.difficulte,
      energie: feedback.energie,
      douleur: feedback.douleur,
      commentaire: feedback.commentaire,
      statut: "termine",
    })
    .eq("id", sessionLogId);

  if (logError) return { error: logError.message };

  const completionRate =
    setResults.length > 0 ? setResults.filter((s) => s.termine).length / setResults.length : 0;

  await new RuleBasedSessionAdapter().adapt(sessionLogId, feedback, completionRate);

  redirect("/dashboard");
}

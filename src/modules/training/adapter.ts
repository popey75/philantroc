import { createClient } from "@/lib/supabase/server";
import type { SessionAdapter, SessionFeedbackInput } from "./types";

type Signal = "augmenter" | "diminuer" | "maintenir";

function computeSignal(feedback: SessionFeedbackInput, completionRate: number): Signal {
  if (feedback.difficulte === "facile" || (completionRate >= 1 && feedback.energie >= 3)) {
    return "augmenter";
  }
  if (
    feedback.difficulte === "difficile" ||
    feedback.difficulte === "tres_difficile" ||
    completionRate < 0.7
  ) {
    return "diminuer";
  }
  return "maintenir";
}

/**
 * V1 : règles simples et prudentes, pensées pour ne jamais progresser trop vite.
 *
 * - Ne modifie que la prescription de la PROCHAINE occurrence (session_exercises) ;
 *   l'historique (session_logs / set_logs) n'est jamais altéré.
 * - Plafond/plancher ±30% autour de `repetitions_base` (fixé une fois à la génération
 *   du programme) : la progression reste bornée quel que soit le nombre de séances
 *   déjà adaptées, elle ne peut pas s'emballer.
 * - Si une douleur/gêne a été signalée sur un exercice précis, sa difficulté n'est
 *   jamais augmentée — indépendamment du ressenti global de la séance. La douleur
 *   n'est donc jamais traitée comme un simple signal de performance parmi d'autres.
 *   Aucun diagnostic médical n'est fait ; c'est uniquement un garde-fou de prudence.
 *   `session_exercise_feedback.douleur` est aussi l'architecture prévue pour, plus
 *   tard, proposer une alternative adaptée à cet exercice.
 *
 * Interface conçue pour être remplacée par une adaptation IA plus tard sans changer
 * les appelants.
 */
export class RuleBasedSessionAdapter implements SessionAdapter {
  async adapt(
    sessionLogId: string,
    feedback: SessionFeedbackInput,
    completionRate: number
  ): Promise<void> {
    const supabase = await createClient();

    const { data: sessionLog } = await supabase
      .from("session_logs")
      .select("session_id")
      .eq("id", sessionLogId)
      .maybeSingle();

    if (!sessionLog) return;

    const { data: sessionExercises } = await supabase
      .from("session_exercises")
      .select("*")
      .eq("session_id", sessionLog.session_id);

    if (!sessionExercises || sessionExercises.length === 0) return;

    const signal = computeSignal(feedback, completionRate);
    const painIds = new Set(feedback.painSessionExerciseIds);

    for (const se of sessionExercises) {
      const painFlagged = painIds.has(se.id);
      const ceiling = Math.round(se.repetitions_base * 1.3);
      const floor = Math.max(6, Math.round(se.repetitions_base * 0.7));

      let newReps = se.repetitions;
      if (signal === "augmenter" && !painFlagged) {
        newReps = Math.min(ceiling, se.repetitions + 1);
      } else if (signal === "diminuer") {
        newReps = Math.max(floor, se.repetitions - 1);
      }
      // douleur signalée + signal "augmenter" => aucune modification (jamais de hausse).
      // signal "maintenir" => aucune modification.

      if (newReps !== se.repetitions) {
        await supabase.from("session_exercises").update({ repetitions: newReps }).eq("id", se.id);
      }
    }
  }
}

import { createClient } from "@/lib/supabase/server";
import type { GroupeMusculaire } from "@/types/database.types";
import type { ProgramGenerator, ProgramGeneratorInput, TrainingProgram } from "./types";

interface ObjectiveTemplate {
  series: number;
  repetitions: number;
  tempsReposSec: number;
}

const OBJECTIVE_TEMPLATES: Record<ProgramGeneratorInput["objectif"], ObjectiveTemplate> = {
  force: { series: 5, repetitions: 5, tempsReposSec: 120 },
  prise_muscle: { series: 4, repetitions: 10, tempsReposSec: 90 },
  perte_gras: { series: 3, repetitions: 15, tempsReposSec: 45 },
  cardio: { series: 3, repetitions: 20, tempsReposSec: 30 },
  remise_forme: { series: 3, repetitions: 12, tempsReposSec: 60 },
  performance: { series: 3, repetitions: 12, tempsReposSec: 60 },
};

const BASE_CATEGORIES: GroupeMusculaire[] = ["jambes", "poussee", "tirage", "abdominaux"];

function categoriesForObjectif(objectif: ProgramGeneratorInput["objectif"]): GroupeMusculaire[] {
  return objectif === "cardio" ? [...BASE_CATEGORIES, "cardio"] : BASE_CATEGORIES;
}

/**
 * V1 : sélection par règles parmi des templates prédéfinis (pas d'IA).
 * Voir SessionAdapter (adapter.ts) pour l'ajustement des séances existantes.
 */
export class RuleBasedProgramGenerator implements ProgramGenerator {
  async generate(userId: string, input: ProgramGeneratorInput): Promise<TrainingProgram> {
    const supabase = await createClient();

    const { data: exercises, error: exercisesError } = await supabase
      .from("exercises")
      .select("*");

    if (exercisesError || !exercises || exercises.length === 0) {
      throw new Error(
        exercisesError?.message ?? "Le catalogue d'exercices est vide (migration 0002 non exécutée ?)."
      );
    }

    const availableEquipement = new Set([...input.equipement, "aucun"]);
    const usable = exercises.filter((ex) =>
      ex.equipement_requis.every((eq) => availableEquipement.has(eq))
    );

    const categories = categoriesForObjectif(input.objectif);
    const byCategory = new Map<GroupeMusculaire, typeof usable>();
    for (const cat of categories) {
      byCategory.set(
        cat,
        usable.filter((ex) => ex.groupe_musculaire === cat)
      );
    }

    const template = OBJECTIVE_TEMPLATES[input.objectif];
    const sessionsCount = input.seancesSemaine;

    const { data: program, error: programError } = await supabase
      .from("training_programs")
      .insert({
        user_id: userId,
        nom: "Programme personnalisé",
        objectif: input.objectif,
        status: "actif",
      })
      .select()
      .single();

    if (programError || !program) {
      throw new Error(programError?.message ?? "Impossible de créer le programme.");
    }

    for (let i = 0; i < sessionsCount; i++) {
      const { data: session, error: sessionError } = await supabase
        .from("training_sessions")
        .insert({
          program_id: program.id,
          nom: `Séance ${i + 1}`,
          objectif_seance: "Renforcement complet du corps",
          ordre: i,
          semaine: 1,
        })
        .select()
        .single();

      if (sessionError || !session) {
        throw new Error(sessionError?.message ?? "Impossible de créer la séance.");
      }

      const rows = categories.flatMap((cat, catIndex) => {
        const options = byCategory.get(cat) ?? [];
        if (options.length === 0) return [];
        const exercise = options[i % options.length];
        return [
          {
            session_id: session.id,
            exercise_id: exercise.id,
            series: template.series,
            repetitions: template.repetitions,
            repetitions_base: template.repetitions,
            temps_repos_sec: template.tempsReposSec,
            ordre: catIndex,
          },
        ];
      });

      if (rows.length > 0) {
        const { error: seError } = await supabase.from("session_exercises").insert(rows);
        if (seError) throw new Error(seError.message);
      }
    }

    return {
      id: program.id,
      userId: program.user_id,
      nom: program.nom,
      objectif: program.objectif,
      status: program.status,
      createdAt: program.created_at,
    };
  }
}

export async function ensureActiveProgram(
  userId: string,
  input: ProgramGeneratorInput
): Promise<void> {
  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("training_programs")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "actif")
    .maybeSingle();

  if (existing) return;

  await new RuleBasedProgramGenerator().generate(userId, input);
}

"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ensureActiveProgram } from "@/modules/training/generator";
import type { SportProfile } from "./types";

export async function saveSportProfile(profile: SportProfile) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.from("sport_profiles").upsert({
    user_id: user.id,
    age: profile.age,
    sexe: profile.sexe,
    taille_cm: profile.tailleCm,
    poids_kg: profile.poidsKg,
    niveau: profile.niveau,
    objectif_principal: profile.objectifPrincipal,
    seances_semaine: profile.seancesSemaine,
    duree_seance_min: profile.dureeSeanceMin,
    lieu: profile.lieu,
    equipement: profile.equipement,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    return { error: error.message };
  }

  try {
    await ensureActiveProgram(user.id, {
      niveau: profile.niveau,
      objectif: profile.objectifPrincipal,
      seancesSemaine: profile.seancesSemaine,
      dureeSeanceMin: profile.dureeSeanceMin,
      lieu: profile.lieu,
      equipement: profile.equipement,
    });
  } catch {
    // Le dashboard régénère le programme au besoin si cette étape échoue ici.
  }

  redirect("/dashboard");
}

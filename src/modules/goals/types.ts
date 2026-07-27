import type { ObjectifPrincipal } from "@/types/database.types";

export interface GoalDefinition {
  value: ObjectifPrincipal;
  label: string;
  description: string;
}

export const GOALS: GoalDefinition[] = [
  {
    value: "prise_muscle",
    label: "Prise de muscle",
    description: "Développer ta masse musculaire",
  },
  {
    value: "perte_gras",
    label: "Perte de gras",
    description: "Réduire ta masse grasse tout en gardant ton muscle",
  },
  {
    value: "remise_forme",
    label: "Remise en forme",
    description: "Retrouver énergie et condition physique générale",
  },
  {
    value: "cardio",
    label: "Cardio",
    description: "Améliorer ton endurance et ta capacité respiratoire",
  },
  {
    value: "force",
    label: "Force",
    description: "Augmenter ta force maximale",
  },
  {
    value: "performance",
    label: "Performance sportive",
    description: "Progresser dans une pratique sportive spécifique",
  },
];

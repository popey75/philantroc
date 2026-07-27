import type {
  LieuEntrainement,
  Niveau,
  ObjectifPrincipal,
} from "@/types/database.types";

export interface SportProfile {
  age: number;
  sexe: "homme" | "femme" | "autre";
  tailleCm: number;
  poidsKg: number;
  niveau: Niveau;
  objectifPrincipal: ObjectifPrincipal;
  seancesSemaine: number;
  dureeSeanceMin: number;
  lieu: LieuEntrainement;
  equipement: string[];
}

export const NIVEAUX: { value: Niveau; label: string }[] = [
  { value: "debutant", label: "Débutant" },
  { value: "intermediaire", label: "Intermédiaire" },
  { value: "avance", label: "Avancé" },
];

export const LIEUX: { value: LieuEntrainement; label: string }[] = [
  { value: "maison", label: "Maison" },
  { value: "salle", label: "Salle" },
  { value: "exterieur", label: "Extérieur" },
];

export const EQUIPEMENTS: { value: string; label: string }[] = [
  { value: "aucun", label: "Aucun matériel" },
  { value: "halteres", label: "Haltères" },
  { value: "barre", label: "Barre & poids" },
  { value: "elastiques", label: "Élastiques" },
  { value: "banc", label: "Banc" },
  { value: "machines", label: "Machines de salle" },
];

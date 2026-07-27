export type Niveau = "debutant" | "intermediaire" | "avance";

export type ObjectifPrincipal =
  | "prise_muscle"
  | "perte_gras"
  | "remise_forme"
  | "cardio"
  | "force"
  | "performance";

export type LieuEntrainement = "maison" | "salle" | "exterieur";

export type PhotoType = "face" | "profil_gauche" | "profil_droit" | "dos";

export type ProgramStatus = "actif" | "termine" | "archive";

export type GroupeMusculaire =
  | "jambes"
  | "poussee"
  | "tirage"
  | "epaules"
  | "abdominaux"
  | "cardio";

export type Difficulte = "facile" | "correcte" | "difficile" | "tres_difficile";

export type StatutSeance = "en_cours" | "termine";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          created_at?: string;
        };
        Update: Partial<{
          name: string;
          email: string;
        }>;
        Relationships: [];
      };
      sport_profiles: {
        Row: {
          user_id: string;
          age: number;
          sexe: string;
          taille_cm: number;
          poids_kg: number;
          niveau: Niveau;
          objectif_principal: ObjectifPrincipal;
          seances_semaine: number;
          duree_seance_min: number;
          lieu: LieuEntrainement;
          equipement: string[];
          updated_at: string;
        };
        Insert: {
          user_id: string;
          age: number;
          sexe: string;
          taille_cm: number;
          poids_kg: number;
          niveau: Niveau;
          objectif_principal: ObjectifPrincipal;
          seances_semaine: number;
          duree_seance_min: number;
          lieu: LieuEntrainement;
          equipement: string[];
          updated_at?: string;
        };
        Update: Partial<{
          age: number;
          sexe: string;
          taille_cm: number;
          poids_kg: number;
          niveau: Niveau;
          objectif_principal: ObjectifPrincipal;
          seances_semaine: number;
          duree_seance_min: number;
          lieu: LieuEntrainement;
          equipement: string[];
          updated_at: string;
        }>;
        Relationships: [];
      };
      training_programs: {
        Row: {
          id: string;
          user_id: string;
          nom: string;
          objectif: ObjectifPrincipal;
          status: ProgramStatus;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          nom: string;
          objectif: ObjectifPrincipal;
          status?: ProgramStatus;
          created_at?: string;
        };
        Update: Partial<{
          nom: string;
          objectif: ObjectifPrincipal;
          status: ProgramStatus;
        }>;
        Relationships: [];
      };
      training_sessions: {
        Row: {
          id: string;
          program_id: string;
          nom: string;
          objectif_seance: string | null;
          ordre: number;
          semaine: number;
        };
        Insert: {
          id?: string;
          program_id: string;
          nom: string;
          objectif_seance?: string | null;
          ordre?: number;
          semaine?: number;
        };
        Update: Partial<{
          nom: string;
          objectif_seance: string | null;
          ordre: number;
          semaine: number;
        }>;
        Relationships: [];
      };
      exercises: {
        Row: {
          id: string;
          nom: string;
          groupe_musculaire: GroupeMusculaire | null;
          equipement_requis: string[];
          description: string | null;
          video_url: string | null;
          illustration_url: string | null;
          instructions: string[];
          conseils: string[];
          muscle_principal: string | null;
          muscles_secondaires: string[];
        };
        Insert: {
          id?: string;
          nom: string;
          groupe_musculaire?: GroupeMusculaire | null;
          equipement_requis?: string[];
          description?: string | null;
          video_url?: string | null;
          illustration_url?: string | null;
          instructions?: string[];
          conseils?: string[];
          muscle_principal?: string | null;
          muscles_secondaires?: string[];
        };
        Update: Partial<{
          nom: string;
          groupe_musculaire: GroupeMusculaire | null;
          equipement_requis: string[];
          description: string | null;
          video_url: string | null;
          illustration_url: string | null;
          instructions: string[];
          conseils: string[];
          muscle_principal: string | null;
          muscles_secondaires: string[];
        }>;
        Relationships: [];
      };
      session_exercises: {
        Row: {
          id: string;
          session_id: string;
          exercise_id: string;
          series: number;
          repetitions: number;
          repetitions_base: number;
          temps_repos_sec: number;
          ordre: number;
        };
        Insert: {
          id?: string;
          session_id: string;
          exercise_id: string;
          series?: number;
          repetitions?: number;
          repetitions_base?: number;
          temps_repos_sec?: number;
          ordre?: number;
        };
        Update: Partial<{
          series: number;
          repetitions: number;
          repetitions_base: number;
          temps_repos_sec: number;
          ordre: number;
        }>;
        Relationships: [];
      };
      session_logs: {
        Row: {
          id: string;
          user_id: string;
          session_id: string;
          date: string;
          difficulte: Difficulte | null;
          energie: number | null;
          douleur: string | null;
          commentaire: string | null;
          statut: StatutSeance;
        };
        Insert: {
          id?: string;
          user_id: string;
          session_id: string;
          date?: string;
          difficulte?: Difficulte | null;
          energie?: number | null;
          douleur?: string | null;
          commentaire?: string | null;
          statut?: StatutSeance;
        };
        Update: Partial<{
          difficulte: Difficulte | null;
          energie: number | null;
          douleur: string | null;
          commentaire: string | null;
          statut: StatutSeance;
        }>;
        Relationships: [];
      };
      set_logs: {
        Row: {
          id: string;
          session_log_id: string;
          session_exercise_id: string;
          serie_numero: number;
          repetitions_realisees: number | null;
          poids_kg: number | null;
          termine: boolean;
        };
        Insert: {
          id?: string;
          session_log_id: string;
          session_exercise_id: string;
          serie_numero: number;
          repetitions_realisees?: number | null;
          poids_kg?: number | null;
          termine?: boolean;
        };
        Update: Partial<{
          repetitions_realisees: number | null;
          poids_kg: number | null;
          termine: boolean;
        }>;
        Relationships: [];
      };
      session_exercise_feedback: {
        Row: {
          id: string;
          session_log_id: string;
          session_exercise_id: string;
          douleur: boolean;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_log_id: string;
          session_exercise_id: string;
          douleur?: boolean;
          note?: string | null;
          created_at?: string;
        };
        Update: Partial<{
          douleur: boolean;
          note: string | null;
        }>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

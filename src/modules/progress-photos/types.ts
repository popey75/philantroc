import type { PhotoType } from "@/types/database.types";

export const TIMELINE_WEEKS = [1, 4, 8, 12] as const;
export type TimelineWeek = (typeof TIMELINE_WEEKS)[number];

export interface ProgressPhoto {
  id: string;
  userId: string;
  type: PhotoType;
  storagePath: string;
  weekLabel: number;
  takenAt: string;
  /**
   * Réservé à une future analyse de composition corporelle par IA.
   * Non utilisé et non affiché en V1 — aucune analyse automatique n'est réalisée.
   */
  aiAnalysis: Record<string, unknown> | null;
}

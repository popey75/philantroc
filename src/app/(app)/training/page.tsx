import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getSportProfile } from "@/modules/profile/queries";
import { ensureActiveProgram } from "@/modules/training/generator";
import { getActiveProgram, getProgramSessions, getNextSession } from "@/modules/training/queries";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export default async function TrainingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getSportProfile(user.id);
  if (!profile) {
    redirect("/onboarding");
  }

  let program = await getActiveProgram(user.id);
  if (!program) {
    try {
      await ensureActiveProgram(user.id, {
        niveau: profile.niveau,
        objectif: profile.objectif_principal,
        seancesSemaine: profile.seances_semaine,
        dureeSeanceMin: profile.duree_seance_min,
        lieu: profile.lieu,
        equipement: profile.equipement,
      });
      program = await getActiveProgram(user.id);
    } catch {
      // Catalogue d'exercices pas encore disponible (migration en attente).
    }
  }

  if (!program) {
    return (
      <main className="flex flex-1 flex-col px-6 py-8">
        <h1 className="font-display text-2xl font-semibold">Ton programme</h1>
        <p className="mt-4 text-muted">
          Impossible de générer ton programme pour le moment. Réessaie dans quelques instants.
        </p>
      </main>
    );
  }

  const sessions = await getProgramSessions(program.id);
  const next = await getNextSession(user.id);

  return (
    <main className="flex flex-1 flex-col gap-6 px-6 py-8">
      <div>
        <p className="text-sm text-muted">Ton programme</p>
        <h1 className="font-display text-2xl font-semibold">{program.nom}</h1>
      </div>

      <div className="space-y-3">
        {sessions.map((session) => {
          const isNext = next?.session.id === session.id;
          return (
            <Link key={session.id} href={`/training/${session.id}`}>
              <Card
                className={cn(
                  "flex items-center justify-between",
                  isNext && "border-accent"
                )}
              >
                <div>
                  <p className="font-medium">{session.nom}</p>
                  <p className="text-sm text-muted">{session.objectif_seance}</p>
                </div>
                {isNext && (
                  <span className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                    Aujourd&apos;hui
                  </span>
                )}
              </Card>
            </Link>
          );
        })}
      </div>
    </main>
  );
}

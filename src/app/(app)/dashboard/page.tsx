import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSportProfile } from "@/modules/profile/queries";
import { ensureActiveProgram } from "@/modules/training/generator";
import { getNextSession, getCompletedSessionLogs } from "@/modules/training/queries";
import { GOALS } from "@/modules/goals/types";
import { Card } from "@/components/ui/Card";
import { LinkButton } from "@/components/ui/Button";
import { signOut } from "@/modules/auth/actions";

function isoWeekKey(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${week}`;
}

export default async function DashboardPage() {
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

  let next = await getNextSession(user.id);
  if (!next) {
    try {
      await ensureActiveProgram(user.id, {
        niveau: profile.niveau,
        objectif: profile.objectif_principal,
        seancesSemaine: profile.seances_semaine,
        dureeSeanceMin: profile.duree_seance_min,
        lieu: profile.lieu,
        equipement: profile.equipement,
      });
      next = await getNextSession(user.id);
    } catch {
      // Catalogue d'exercices pas encore disponible (migration en attente) : on affiche
      // simplement le fallback ci-dessous plutôt que de faire échouer le dashboard.
    }
  }

  const completedLogs = await getCompletedSessionLogs(user.id);
  const seancesRealisees = completedLogs.length;
  const semainesRegularite = new Set(completedLogs.map((l) => isoWeekKey(new Date(l.date)))).size;

  const name = (user.user_metadata?.name as string | undefined) ?? user.email ?? "";
  const goal = GOALS.find((g) => g.value === profile.objectif_principal);

  return (
    <main className="flex flex-1 flex-col gap-6 px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">Bonjour</p>
          <h1 className="font-display text-2xl font-semibold">{name}</h1>
        </div>
        <form action={signOut}>
          <button type="submit" className="text-sm text-muted underline underline-offset-4">
            Déconnexion
          </button>
        </form>
      </div>

      <Card>
        <p className="text-sm text-muted">Objectif principal</p>
        <p className="mt-1 font-display text-xl font-semibold text-accent">
          {goal?.label ?? "—"}
        </p>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="text-center">
          <p className="font-display text-3xl font-semibold">{seancesRealisees}</p>
          <p className="text-sm text-muted">Séances réalisées</p>
        </Card>
        <Card className="text-center">
          <p className="font-display text-3xl font-semibold">{semainesRegularite}</p>
          <p className="text-sm text-muted">Semaines de régularité</p>
        </Card>
      </div>

      <Card>
        <p className="text-sm text-muted">Prochaine séance</p>
        <p className="mt-1 font-medium">
          {next ? next.session.nom : "Ton programme personnalisé arrive bientôt"}
        </p>
      </Card>

      <div className="mt-auto pt-4">
        {next ? (
          <LinkButton href={`/training/${next.session.id}`}>Commencer ma séance</LinkButton>
        ) : (
          <LinkButton href="/training" variant="secondary">
            Voir mon programme
          </LinkButton>
        )}
      </div>
    </main>
  );
}

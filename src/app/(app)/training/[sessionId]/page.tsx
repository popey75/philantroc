import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSportProfile } from "@/modules/profile/queries";
import { getSessionWithExercises } from "@/modules/training/queries";
import { startSession } from "@/modules/training/actions";
import { SessionRunner } from "./SessionRunner";

export default async function TrainingSessionPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;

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

  const data = await getSessionWithExercises(sessionId);
  if (!data) {
    notFound();
  }

  const sessionLogId = await startSession(sessionId);

  return (
    <SessionRunner
      sessionLogId={sessionLogId}
      sessionName={data.session.nom}
      objectifSeance={data.session.objectifSeance}
      exercises={data.exercises}
    />
  );
}

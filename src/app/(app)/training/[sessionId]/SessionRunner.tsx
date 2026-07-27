"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { completeSession } from "@/modules/training/actions";
import type { PrescribedExercise, SessionFeedbackInput, SetResultInput } from "@/modules/training/types";
import type { Difficulte } from "@/types/database.types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import { EQUIPEMENTS } from "@/modules/profile/types";
import { useCountdown, useStopwatch, formatClock } from "./hooks";
import { ExerciseIllustration } from "./ExerciseIllustration";

function equipementLabel(value: string) {
  return EQUIPEMENTS.find((e) => e.value === value)?.label ?? value;
}

const DIFFICULTE_OPTIONS: { value: Difficulte; label: string }[] = [
  { value: "facile", label: "Facile" },
  { value: "correcte", label: "Correcte" },
  { value: "difficile", label: "Difficile" },
  { value: "tres_difficile", label: "Très difficile" },
];

type Screen = "exercise" | "set-rest" | "exercise-transition" | "summary" | "feedback";

function formatRepos(sec: number) {
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  const rest = sec % 60;
  return rest === 0 ? `${min} min` : `${min} min ${rest}s`;
}

export function SessionRunner({
  sessionLogId,
  sessionName,
  objectifSeance,
  exercises,
}: {
  sessionLogId: string;
  sessionName: string;
  objectifSeance: string | null;
  exercises: PrescribedExercise[];
}) {
  const router = useRouter();
  const total = exercises.length;
  const totalSets = exercises.reduce((acc, ex) => acc + ex.series, 0);

  const [screen, setScreen] = useState<Screen>("exercise");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [setsDone, setSetsDone] = useState<Record<string, boolean[]>>(() =>
    Object.fromEntries(exercises.map((ex) => [ex.sessionExerciseId, Array(ex.series).fill(false)]))
  );
  const [weights, setWeights] = useState<Record<string, string>>({});
  const [difficulte, setDifficulte] = useState<Difficulte | null>(null);
  const [energie, setEnergie] = useState<number | null>(null);
  const [painIds, setPainIds] = useState<Set<string>>(new Set());
  const [douleurText, setDouleurText] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const countdown = useCountdown();
  const elapsed = useStopwatch(
    screen === "exercise" || screen === "set-rest" || screen === "exercise-transition"
  );

  const currentExercise = exercises[currentIndex];
  const doneCount = setsDone[currentExercise.sessionExerciseId].filter(Boolean).length;
  const activeSetIndex = setsDone[currentExercise.sessionExerciseId].findIndex((d) => !d);
  const exerciseFullyDone = activeSetIndex === -1;

  const doneSetsTotal = Object.values(setsDone).reduce(
    (acc, arr) => acc + arr.filter(Boolean).length,
    0
  );
  const progressPercent =
    screen === "summary" || screen === "feedback"
      ? 100
      : Math.round((doneSetsTotal / totalSets) * 100);

  const showHeader = screen === "exercise" || screen === "set-rest" || screen === "exercise-transition";

  function validateCurrentSet() {
    if (exerciseFullyDone) return;
    const exId = currentExercise.sessionExerciseId;
    const idx = activeSetIndex;
    const isLastSet = idx === currentExercise.series - 1;

    setSetsDone((prev) => {
      const next = { ...prev, [exId]: [...prev[exId]] };
      next[exId][idx] = true;
      return next;
    });

    if (isLastSet) {
      if (currentIndex === total - 1) {
        setScreen("summary");
      } else {
        setScreen("exercise-transition");
      }
    } else {
      countdown.start(currentExercise.tempsReposSec);
      setScreen("set-rest");
    }
  }

  function afterSetRest() {
    countdown.pause();
    setScreen("exercise");
  }

  function goToNextExercise() {
    setCurrentIndex((i) => i + 1);
    setScreen("exercise");
  }

  function goToPrevious() {
    if (currentIndex === 0) return;
    setCurrentIndex((i) => i - 1);
    setScreen("exercise");
  }

  function togglePain(exerciseId: string) {
    setPainIds((prev) => {
      const next = new Set(prev);
      if (next.has(exerciseId)) next.delete(exerciseId);
      else next.add(exerciseId);
      return next;
    });
  }

  function submit() {
    if (!difficulte || !energie) {
      setError("Merci d'indiquer la difficulté et ton énergie.");
      return;
    }

    const setResults: SetResultInput[] = exercises.flatMap((ex) => {
      const weightRaw = weights[ex.sessionExerciseId];
      const poidsKg = weightRaw ? Number(weightRaw) : null;
      return setsDone[ex.sessionExerciseId].map((termine, i) => ({
        sessionExerciseId: ex.sessionExerciseId,
        serieNumero: i + 1,
        termine,
        repetitionsRealisees: termine ? ex.repetitions : null,
        poidsKg,
      }));
    });

    const feedback: SessionFeedbackInput = {
      difficulte,
      energie,
      douleur: douleurText.trim() || null,
      commentaire: commentaire.trim() || null,
      painSessionExerciseIds: Array.from(painIds),
    };

    startTransition(async () => {
      const result = await completeSession(sessionLogId, setResults, feedback);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <main className="flex flex-1 flex-col">
      {showHeader && (
        <div className="sticky top-0 z-10 border-b border-border bg-background/95 px-6 pb-3 pt-4 backdrop-blur">
          <div className="mb-2 flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => router.push("/training")}
              className="text-muted underline underline-offset-4"
            >
              Quitter
            </button>
            <span className="font-medium">
              Exercice {Math.min(currentIndex + 1, total)} / {total}
            </span>
            <span className="text-muted">{formatClock(elapsed)}</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-elevated">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      {screen === "exercise" && exerciseFullyDone && (
        <motion.div
          key={`exercise-done-${currentIndex}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-6 text-center"
        >
          <p className="font-display text-xl font-semibold">{currentExercise.nom}</p>
          <p className="text-accent">Exercice déjà terminé ✓</p>
          <div className="flex gap-3">
            {currentIndex > 0 && (
              <Button variant="secondary" fullWidth={false} className="px-6" onClick={goToPrevious}>
                Précédent
              </Button>
            )}
            <Button onClick={goToNextExercise} disabled={currentIndex === total - 1}>
              Continuer
            </Button>
          </div>
        </motion.div>
      )}

      {screen === "exercise" && !exerciseFullyDone && (
        <motion.div
          key={`exercise-${currentIndex}-${activeSetIndex}`}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex flex-1 flex-col gap-6 px-6 py-6"
        >
          <div>
            <p className="text-sm text-muted">{objectifSeance}</p>
            <h1 className="font-display text-2xl font-semibold">{sessionName}</h1>
          </div>

          <Card>
            <ExerciseIllustration
              groupeMusculaire={currentExercise.groupeMusculaire}
              illustrationUrl={currentExercise.illustrationUrl}
              className="h-36 w-full overflow-hidden rounded-2xl bg-surface-elevated"
            />

            <p className="mt-4 font-display text-xl font-semibold">{currentExercise.nom}</p>
            {currentExercise.description && (
              <p className="mt-1 text-sm text-muted">{currentExercise.description}</p>
            )}

            {(currentExercise.musclePrincipal || currentExercise.musclesSecondaires.length > 0) && (
              <div className="mt-3 space-y-1 text-sm">
                {currentExercise.musclePrincipal && (
                  <p>
                    <span aria-hidden>🎯</span> Principal :{" "}
                    <span className="font-medium">{currentExercise.musclePrincipal}</span>
                  </p>
                )}
                {currentExercise.musclesSecondaires.length > 0 && (
                  <p className="text-muted">
                    <span aria-hidden>💪</span> Secondaires :{" "}
                    {currentExercise.musclesSecondaires.join(", ")}
                  </p>
                )}
              </div>
            )}

            {currentExercise.instructions.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-muted">Comment réaliser l&apos;exercice</p>
                <ol className="mt-1.5 space-y-1 text-sm">
                  {currentExercise.instructions.map((step, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-accent">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {currentExercise.conseils.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-muted">Conseils techniques</p>
                <ul className="mt-1.5 space-y-1 text-sm">
                  {currentExercise.conseils.map((tip, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-accent">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {currentExercise.equipementRequis.length > 0 && (
              <div className="mt-4">
                <p className="text-sm font-medium text-muted">Matériel</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {currentExercise.equipementRequis.map((eq) => (
                    <span
                      key={eq}
                      className="rounded-full border border-border bg-surface-elevated px-3 py-1 text-xs"
                    >
                      {equipementLabel(eq)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-4 text-sm text-accent">
              {currentExercise.series} séries × {currentExercise.repetitions} répétitions · Repos{" "}
              {formatRepos(currentExercise.tempsReposSec)}
            </p>

            <label className="mt-4 block">
              <span className="text-sm text-muted">Poids utilisé (kg, facultatif)</span>
              <input
                type="number"
                min={0}
                step={0.5}
                value={weights[currentExercise.sessionExerciseId] ?? ""}
                onChange={(e) =>
                  setWeights((prev) => ({
                    ...prev,
                    [currentExercise.sessionExerciseId]: e.target.value,
                  }))
                }
                className="mt-1 w-full rounded-2xl border border-border bg-surface-elevated px-4 py-2.5 text-foreground outline-none transition-colors focus:border-accent"
              />
            </label>

            <div className="mt-5 flex flex-col items-center gap-3">
              <div className="flex gap-2">
                {Array.from({ length: currentExercise.series }).map((_, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-2.5 w-2.5 rounded-full transition-colors",
                      i < doneCount ? "bg-accent" : "bg-surface-elevated"
                    )}
                  />
                ))}
              </div>
              <p className="font-display text-3xl font-semibold">
                Série {activeSetIndex + 1} / {currentExercise.series}
              </p>
              <Button onClick={validateCurrentSet}>Valider la série</Button>
            </div>
          </Card>

          {currentIndex > 0 && (
            <Button
              variant="secondary"
              fullWidth={false}
              className="mt-auto self-start px-6"
              onClick={goToPrevious}
            >
              Précédent
            </Button>
          )}
        </motion.div>
      )}

      {screen === "set-rest" && (
        <motion.div
          key="set-rest"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-6 text-center"
        >
          <p className="text-sm text-muted">
            Repos avant la série {activeSetIndex + 1} de {currentExercise.nom}
          </p>
          <p
            className={cn(
              "font-display text-6xl font-semibold tabular-nums",
              countdown.remaining === 0 && "animate-pulse text-accent"
            )}
          >
            {formatClock(countdown.remaining)}
          </p>

          {countdown.remaining === 0 ? (
            <>
              <p className="font-medium text-accent">Repos terminé, c&apos;est reparti !</p>
              <Button onClick={afterSetRest} className="max-w-xs">
                Série suivante
              </Button>
            </>
          ) : (
            <div className="flex w-full max-w-xs flex-col gap-3">
              <div className="flex gap-3">
                <Button
                  variant="secondary"
                  onClick={() => (countdown.running ? countdown.pause() : countdown.resume())}
                >
                  {countdown.running ? "Pause" : "Reprendre"}
                </Button>
                <Button variant="secondary" onClick={() => countdown.addSeconds(30)}>
                  +30s
                </Button>
              </div>
              <Button variant="ghost" onClick={afterSetRest}>
                Passer le repos
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {screen === "exercise-transition" && (
        <motion.div
          key="exercise-transition"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-6 text-center"
        >
          <p className="text-4xl">✓</p>
          <p className="font-display text-xl font-semibold">{currentExercise.nom} terminé</p>
          <p className="text-sm text-muted">Prochain exercice</p>
          <p className="font-display text-2xl font-semibold text-accent">
            {exercises[currentIndex + 1]?.nom}
          </p>
          <Button onClick={goToNextExercise} className="mt-2 max-w-xs">
            Suivant : {exercises[currentIndex + 1]?.nom}
          </Button>
        </motion.div>
      )}

      {screen === "summary" && (
        <motion.div
          key="summary"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-6 text-center"
        >
          <p className="text-5xl">🎉</p>
          <h1 className="font-display text-2xl font-semibold">Séance terminée !</h1>

          <div className="grid w-full max-w-sm grid-cols-2 gap-4">
            <Card className="text-center">
              <p className="font-display text-2xl font-semibold">{formatClock(elapsed)}</p>
              <p className="text-sm text-muted">Durée totale</p>
            </Card>
            <Card className="text-center">
              <p className="font-display text-2xl font-semibold">{total}</p>
              <p className="text-sm text-muted">Exercices terminés</p>
            </Card>
            <Card className="col-span-2 text-center">
              <p className="font-display text-2xl font-semibold">{doneSetsTotal}</p>
              <p className="text-sm text-muted">Séries réalisées</p>
            </Card>
          </div>

          <div className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-surface-elevated">
            <div className="h-full w-full rounded-full bg-accent" />
          </div>

          <Button onClick={() => setScreen("feedback")} className="max-w-xs">
            Continuer
          </Button>
        </motion.div>
      )}

      {screen === "feedback" && (
        <motion.div
          key="feedback"
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className="flex flex-1 flex-col gap-6 px-6 py-8"
        >
          <h1 className="font-display text-2xl font-semibold">
            Comment s&apos;est passée ta séance ?
          </h1>

          <div>
            <p className="mb-2 text-sm font-medium text-muted">Difficulté ressentie</p>
            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTE_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDifficulte(value)}
                  className={cn(
                    "rounded-2xl border px-4 py-3 text-sm font-medium transition-colors",
                    difficulte === value
                      ? "border-accent bg-accent/10"
                      : "border-border bg-surface-elevated hover:border-muted"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-muted">
              Énergie (1 = épuisé, 5 = en pleine forme)
            </p>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setEnergie(n)}
                  className={cn(
                    "h-12 flex-1 rounded-2xl border text-sm font-medium transition-colors",
                    energie === n
                      ? "border-accent bg-accent/10"
                      : "border-border bg-surface-elevated hover:border-muted"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-muted">
              Douleur ou gêne sur un exercice en particulier ?
            </p>
            <div className="space-y-2">
              {exercises.map((ex) => (
                <label
                  key={ex.sessionExerciseId}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface-elevated px-4 py-3"
                >
                  <input
                    type="checkbox"
                    checked={painIds.has(ex.sessionExerciseId)}
                    onChange={() => togglePain(ex.sessionExerciseId)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span className="text-sm">{ex.nom}</span>
                </label>
              ))}
            </div>
            <textarea
              value={douleurText}
              onChange={(e) => setDouleurText(e.target.value)}
              placeholder="Précise si besoin (facultatif)"
              rows={2}
              className="mt-2 w-full rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent"
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-muted">Commentaire (facultatif)</p>
            <textarea
              value={commentaire}
              onChange={(e) => setCommentaire(e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-border bg-surface-elevated px-4 py-3 text-foreground placeholder:text-muted outline-none transition-colors focus:border-accent"
            />
          </div>

          {error && <p className="text-sm text-danger">{error}</p>}

          <div className="mt-auto flex gap-3 pt-4">
            <Button
              variant="secondary"
              fullWidth={false}
              className="px-6"
              onClick={() => setScreen("summary")}
            >
              Retour
            </Button>
            <Button onClick={submit} disabled={pending}>
              {pending ? "Enregistrement..." : "Terminer ma séance"}
            </Button>
          </div>
        </motion.div>
      )}
    </main>
  );
}

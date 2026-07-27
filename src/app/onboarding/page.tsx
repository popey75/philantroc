"use client";

import { useState, useTransition } from "react";
import { motion } from "framer-motion";
import { saveSportProfile } from "@/modules/profile/actions";
import type { SportProfile } from "@/modules/profile/types";
import { NIVEAUX, LIEUX, EQUIPEMENTS } from "@/modules/profile/types";
import { GOALS } from "@/modules/goals/types";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";
import { StepIndicator } from "@/components/ui/StepIndicator";
import { cn } from "@/lib/utils";

type Draft = Partial<SportProfile>;

const TOTAL_STEPS = 7;

function ChoiceCard({
  label,
  description,
  selected,
  onClick,
}: {
  label: string;
  description?: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full rounded-2xl border px-5 py-4 text-left transition-colors",
        selected
          ? "border-accent bg-accent/10"
          : "border-border bg-surface-elevated hover:border-muted"
      )}
    >
      <div className="font-medium text-foreground">{label}</div>
      {description && <div className="text-sm text-muted">{description}</div>}
    </button>
  );
}

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({ equipement: [] });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function update(patch: Draft) {
    setDraft((d) => ({ ...d, ...patch }));
  }

  function next() {
    setError(null);
    setStep((s) => Math.min(s + 1, TOTAL_STEPS - 1));
  }

  function back() {
    setError(null);
    setStep((s) => Math.max(s - 1, 0));
  }

  function toggleEquipement(value: string) {
    const current = draft.equipement ?? [];
    update({
      equipement: current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value],
    });
  }

  function submit() {
    const profile = draft as SportProfile;
    startTransition(async () => {
      const result = await saveSportProfile(profile);
      if (result?.error) setError(result.error);
    });
  }

  const canContinue = (() => {
    switch (step) {
      case 0:
        return !!draft.age && !!draft.sexe;
      case 1:
        return !!draft.tailleCm && !!draft.poidsKg;
      case 2:
        return !!draft.niveau;
      case 3:
        return !!draft.objectifPrincipal;
      case 4:
        return !!draft.seancesSemaine && !!draft.dureeSeanceMin;
      case 5:
        return !!draft.lieu;
      case 6:
        return (draft.equipement?.length ?? 0) > 0;
      default:
        return false;
    }
  })();

  const isLast = step === TOTAL_STEPS - 1;

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col">
        <StepIndicator step={step} total={TOTAL_STEPS} />

        <div className="flex-1 py-8">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="space-y-6"
            >
              {step === 0 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Parle-nous de toi</h1>
                  <Field label="Âge" htmlFor="age">
                    <Input
                      id="age"
                      type="number"
                      min={12}
                      max={100}
                      value={draft.age ?? ""}
                      onChange={(e) => update({ age: Number(e.target.value) })}
                    />
                  </Field>
                  <div>
                    <p className="mb-2 text-sm font-medium text-muted">Sexe</p>
                    <div className="grid grid-cols-3 gap-2">
                      {(["homme", "femme", "autre"] as const).map((value) => (
                        <ChoiceCard
                          key={value}
                          label={value === "homme" ? "Homme" : value === "femme" ? "Femme" : "Autre"}
                          selected={draft.sexe === value}
                          onClick={() => update({ sexe: value })}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Tes mensurations</h1>
                  <Field label="Taille (cm)" htmlFor="taille">
                    <Input
                      id="taille"
                      type="number"
                      min={100}
                      max={250}
                      value={draft.tailleCm ?? ""}
                      onChange={(e) => update({ tailleCm: Number(e.target.value) })}
                    />
                  </Field>
                  <Field label="Poids (kg)" htmlFor="poids">
                    <Input
                      id="poids"
                      type="number"
                      min={30}
                      max={300}
                      value={draft.poidsKg ?? ""}
                      onChange={(e) => update({ poidsKg: Number(e.target.value) })}
                    />
                  </Field>
                </>
              )}

              {step === 2 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Ton niveau sportif</h1>
                  <div className="space-y-2">
                    {NIVEAUX.map(({ value, label }) => (
                      <ChoiceCard
                        key={value}
                        label={label}
                        selected={draft.niveau === value}
                        onClick={() => update({ niveau: value })}
                      />
                    ))}
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Ton objectif principal</h1>
                  <div className="space-y-2">
                    {GOALS.map(({ value, label, description }) => (
                      <ChoiceCard
                        key={value}
                        label={label}
                        description={description}
                        selected={draft.objectifPrincipal === value}
                        onClick={() => update({ objectifPrincipal: value })}
                      />
                    ))}
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Ta disponibilité</h1>
                  <Field label="Séances par semaine" htmlFor="seances">
                    <Input
                      id="seances"
                      type="number"
                      min={1}
                      max={7}
                      value={draft.seancesSemaine ?? ""}
                      onChange={(e) => update({ seancesSemaine: Number(e.target.value) })}
                    />
                  </Field>
                  <Field label="Durée moyenne par séance (min)" htmlFor="duree">
                    <Input
                      id="duree"
                      type="number"
                      min={10}
                      max={180}
                      step={5}
                      value={draft.dureeSeanceMin ?? ""}
                      onChange={(e) => update({ dureeSeanceMin: Number(e.target.value) })}
                    />
                  </Field>
                </>
              )}

              {step === 5 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Ton lieu d&apos;entraînement</h1>
                  <div className="space-y-2">
                    {LIEUX.map(({ value, label }) => (
                      <ChoiceCard
                        key={value}
                        label={label}
                        selected={draft.lieu === value}
                        onClick={() => update({ lieu: value })}
                      />
                    ))}
                  </div>
                </>
              )}

              {step === 6 && (
                <>
                  <h1 className="font-display text-2xl font-semibold">Ton équipement disponible</h1>
                  <p className="text-sm text-muted">Sélectionne tout ce que tu as à disposition.</p>
                  <div className="space-y-2">
                    {EQUIPEMENTS.map(({ value, label }) => (
                      <ChoiceCard
                        key={value}
                        label={label}
                        selected={(draft.equipement ?? []).includes(value)}
                        onClick={() => toggleEquipement(value)}
                      />
                    ))}
                  </div>
                  {error && <p className="text-sm text-danger">{error}</p>}
                </>
              )}
            </motion.div>
        </div>

        <div className="flex gap-3">
          {step > 0 && (
            <Button variant="secondary" fullWidth={false} className="px-6" onClick={back}>
              Retour
            </Button>
          )}
          <Button
            disabled={!canContinue || pending}
            onClick={isLast ? submit : next}
          >
            {isLast ? (pending ? "Enregistrement..." : "Terminer") : "Continuer"}
          </Button>
        </div>
      </div>
    </main>
  );
}

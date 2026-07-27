"use client";

import { useActionState } from "react";
import { signUpWithEmail, signInWithGoogle } from "@/modules/auth/actions";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signUpWithEmail, { error: null });

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4">
        <Field label="Nom" htmlFor="name">
          <Input id="name" name="name" type="text" autoComplete="name" required />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Mot de passe" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>
        {state.error && <p className="text-sm text-danger">{state.error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Création..." : "Créer mon compte"}
        </Button>
      </form>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted">ou</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form action={signInWithGoogle}>
        <Button type="submit" variant="secondary">
          Continuer avec Google
        </Button>
      </form>
      <Button type="button" variant="secondary" disabled>
        Continuer avec Apple — bientôt disponible
      </Button>
    </div>
  );
}

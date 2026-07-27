"use client";

import { useActionState } from "react";
import { signInWithEmail, signInWithGoogle } from "@/modules/auth/actions";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Input";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signInWithEmail, { error: null });

  return (
    <div className="space-y-4">
      <form action={formAction} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Mot de passe" htmlFor="password">
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </Field>
        {state.error && <p className="text-sm text-danger">{state.error}</p>}
        <Button type="submit" disabled={pending}>
          {pending ? "Connexion..." : "Se connecter"}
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

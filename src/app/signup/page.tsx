import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { SignupForm } from "./SignupForm";

export default function SignupPage() {
  return (
    <main className="flex flex-1 flex-col justify-center px-6 py-16">
      <div className="mx-auto w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4">
          <Logo className="h-7 text-foreground" />
          <h1 className="font-display text-xl font-semibold">Crée ton compte</h1>
        </div>
        <SignupForm />
        <p className="text-center text-sm text-muted">
          Déjà un compte ?{" "}
          <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
            Se connecter
          </Link>
        </p>
      </div>
    </main>
  );
}

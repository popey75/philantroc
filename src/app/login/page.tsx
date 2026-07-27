import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col justify-center px-6 py-16">
      <div className="mx-auto w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-4">
          <Logo className="h-7 text-foreground" />
          <h1 className="font-display text-xl font-semibold">Content de te revoir</h1>
        </div>
        <LoginForm />
        <p className="text-center text-sm text-muted">
          Pas encore de compte ?{" "}
          <Link href="/signup" className="font-medium text-foreground underline underline-offset-4">
            Créer un compte
          </Link>
        </p>
      </div>
    </main>
  );
}

"use client";

import { motion } from "framer-motion";
import { Logo } from "@/components/brand/Logo";
import { LinkButton } from "@/components/ui/Button";

export default function WelcomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-between px-6 py-16">
      <div />
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="flex flex-col items-center gap-6 text-center"
      >
        <Logo className="h-10 text-foreground" />
        <p className="max-w-xs font-display text-2xl font-medium leading-snug text-foreground">
          Ton corps évolue.
          <br />
          Ton coach aussi.
        </p>
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: "easeOut" }}
        className="w-full max-w-sm space-y-3"
      >
        <LinkButton href="/signup">Commencer</LinkButton>
        <p className="text-center text-sm text-muted">
          Déjà un compte ?{" "}
          <a href="/login" className="font-medium text-foreground underline underline-offset-4">
            Se connecter
          </a>
        </p>
      </motion.div>
    </main>
  );
}

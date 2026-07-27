# Reconstruire la base Supabase de PHILANTHRO

Ce dossier contient toutes les migrations SQL nécessaires pour reconstruire
intégralement le schéma de la base de données (tables, colonnes, relations,
contraintes, politiques RLS, fonction/trigger) ainsi que les données de
démarrage (catalogue d'exercices).

## Étapes pour un nouveau projet Supabase

1. Crée un projet Supabase (Free tier suffit).
2. Dans **SQL Editor**, exécute les migrations **dans l'ordre** :
   - `migrations/0001_init.sql`
   - `migrations/0002_training.sql`
   - `migrations/0003_exercise_details.sql`
3. Dans **Authentication → Sign In / Providers → Email**, désactive
   **"Confirm email"**. Ce réglage n'est pas un objet SQL du schéma `public` et
   ne peut donc pas être versionné dans une migration — il doit être refait
   manuellement à chaque nouveau projet Supabase. Sans ça, les nouveaux
   comptes doivent confirmer leur email avant de pouvoir se connecter (ce qui
   fonctionne aussi, juste une étape supplémentaire pour tester rapidement).
4. Dans **Project Settings → Data API**, récupère l'URL du projet et la clé
   `anon public`, puis renseigne-les dans `.env.local` à la racine du projet
   (voir `.env.local.example` pour le format attendu). Ce fichier contient des
   identifiants propres à ton projet Supabase : il n'est **volontairement pas
   versionné** dans Git.

## Non couvert par ces migrations (pas encore construit)

- **Google OAuth** : le bouton existe dans l'UI mais aucun client OAuth n'a
  encore été configuré côté Supabase. À faire dans **Authentication →
  Providers → Google** le jour où c'est activé.
- **Storage bucket pour le Body Scan** : la table `progress_photos` existe
  déjà en base, mais aucune fonctionnalité d'upload n'est construite pour
  l'instant, donc aucun bucket Supabase Storage n'a encore été créé.

## Idempotence

Les trois fichiers peuvent être rejoués sans risque sur une base déjà à jour
(`if not exists`, `drop policy if exists` + `create policy`, `on conflict do
nothing`) — utile si tu dois réappliquer une migration après un doute sur son
exécution.

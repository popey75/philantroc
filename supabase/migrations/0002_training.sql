-- PHILANTHRO — système d'entraînement personnalisé
-- Ajoute : plafond de progression (repetitions_base), feedback douleur par exercice
-- (architecture pour une future suggestion d'alternative, sans diagnostic médical),
-- et un catalogue d'exercices de départ.

-- ============================================================
-- session_exercises : ajoute la prescription de référence (plafond ±30%)
-- ============================================================
alter table public.session_exercises
  add column if not exists repetitions_base int not null default 10;

-- ============================================================
-- session_exercise_feedback : douleur/gêne signalée par exercice
-- Séparé du ressenti global (session_logs) pour que l'adaptateur puisse
-- ne jamais augmenter la difficulté d'un exercice précis sans le confondre
-- avec un simple problème de performance. Réservé également à une future
-- fonctionnalité de suggestion d'exercice alternatif — aucun diagnostic
-- médical n'est fait ni prévu ici.
-- ============================================================
create table if not exists public.session_exercise_feedback (
  id uuid primary key default gen_random_uuid(),
  session_log_id uuid not null references public.session_logs (id) on delete cascade,
  session_exercise_id uuid not null references public.session_exercises (id),
  douleur boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);

alter table public.session_exercise_feedback enable row level security;
drop policy if exists "Les utilisateurs gèrent leur propre feedback d'exercice" on public.session_exercise_feedback;
create policy "Les utilisateurs gèrent leur propre feedback d'exercice"
  on public.session_exercise_feedback for all
  using (
    exists (
      select 1 from public.session_logs sl
      where sl.id = session_exercise_feedback.session_log_id and sl.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.session_logs sl
      where sl.id = session_exercise_feedback.session_log_id and sl.user_id = auth.uid()
    )
  );

-- ============================================================
-- Catalogue d'exercices de départ (idempotent)
-- ============================================================
create unique index if not exists exercises_nom_key on public.exercises (nom);

insert into public.exercises (nom, groupe_musculaire, equipement_requis, description)
values
  ('Squat au poids du corps', 'jambes', '{aucun}', 'Descends bassin vers l''arrière, dos droit, genoux alignés avec les pieds.'),
  ('Fentes avant', 'jambes', '{aucun}', 'Grand pas en avant, descends le genou arrière près du sol, remonte.'),
  ('Squat gobelet', 'jambes', '{halteres}', 'Haltère tenu contre la poitrine, descends en squat, dos droit.'),
  ('Squat barre', 'jambes', '{barre}', 'Barre sur le haut du dos, descends en squat contrôlé.'),
  ('Presse à cuisses', 'jambes', '{machines}', 'Pousse la plateforme en gardant le bas du dos plaqué au dossier.'),
  ('Pompes', 'poussee', '{aucun}', 'Corps gainé, descends la poitrine vers le sol, coudes à 45°.'),
  ('Développé couché haltères', 'poussee', '{halteres,banc}', 'Allongé sur le banc, pousse les haltères au-dessus de la poitrine.'),
  ('Développé militaire haltères', 'poussee', '{halteres}', 'Debout ou assis, pousse les haltères au-dessus de la tête.'),
  ('Développé couché machine', 'poussee', '{machines}', 'Assis, pousse la barre/poignées devant la poitrine.'),
  ('Superman', 'tirage', '{aucun}', 'Allongé sur le ventre, lève bras et jambes en gainant le bas du dos.'),
  ('Rowing élastique', 'tirage', '{elastiques}', 'Élastique fixé devant toi, tire vers le buste en serrant les omoplates.'),
  ('Rowing haltère unilatéral', 'tirage', '{halteres,banc}', 'Un genou et une main sur le banc, tire l''haltère vers la hanche.'),
  ('Tirage poulie basse', 'tirage', '{machines}', 'Assis, tire la poignée vers le buste en serrant les omoplates.'),
  ('Élévations latérales haltères', 'epaules', '{halteres}', 'Bras légèrement fléchis, lève les haltères sur les côtés jusqu''aux épaules.'),
  ('Pompes piquées', 'epaules', '{aucun}', 'Bassin haut, pompe en orientant le mouvement vers le haut de la tête.'),
  ('Gainage (planche)', 'abdominaux', '{aucun}', 'Corps aligné en appui sur avant-bras et pointes de pieds, ventre contracté.'),
  ('Crunchs', 'abdominaux', '{aucun}', 'Allongé, remonte les épaules du sol en contractant les abdominaux.'),
  ('Russian twist', 'abdominaux', '{aucun}', 'Assis en équilibre, fais pivoter le buste de chaque côté.'),
  ('Jumping jacks', 'cardio', '{aucun}', 'Sauts écartant bras et jambes de façon synchronisée.'),
  ('Burpees', 'cardio', '{aucun}', 'Squat, planche, pompe, saut vertical : enchaîne le mouvement complet.'),
  ('Mountain climbers', 'cardio', '{aucun}', 'En position de planche, ramène les genoux vers la poitrine alternativement.'),
  ('Corde à sauter', 'cardio', '{aucun}', 'Sauts réguliers et légers, poignets qui font tourner la corde.')
on conflict (nom) do nothing;

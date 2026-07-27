-- PHILANTHRO — schéma initial V1
-- Domaines : auth (géré par Supabase), profil, objectifs, entraînement (stub),
-- exercices (stub), performance (stub), photos de progression (stub).

-- ============================================================
-- profiles : miroir léger de auth.users, créé automatiquement
-- ============================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Les utilisateurs lisent leur propre profil" on public.profiles;
create policy "Les utilisateurs lisent leur propre profil"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "Les utilisateurs modifient leur propre profil" on public.profiles;
create policy "Les utilisateurs modifient leur propre profil"
  on public.profiles for update
  using (auth.uid() = id);

-- Création automatique d'un profil à l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.email
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- sport_profiles : profil sportif issu de l'onboarding
-- ============================================================
create table if not exists public.sport_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  age int not null check (age between 12 and 100),
  sexe text not null check (sexe in ('homme', 'femme', 'autre')),
  taille_cm int not null check (taille_cm between 100 and 250),
  poids_kg numeric not null check (poids_kg between 30 and 300),
  niveau text not null check (niveau in ('debutant', 'intermediaire', 'avance')),
  objectif_principal text not null check (
    objectif_principal in (
      'prise_muscle', 'perte_gras', 'remise_forme', 'cardio', 'force', 'performance'
    )
  ),
  seances_semaine int not null check (seances_semaine between 1 and 7),
  duree_seance_min int not null check (duree_seance_min between 10 and 180),
  lieu text not null check (lieu in ('maison', 'salle', 'exterieur')),
  equipement text[] not null default '{}',
  updated_at timestamptz not null default now()
);

alter table public.sport_profiles enable row level security;

drop policy if exists "Les utilisateurs gèrent leur propre profil sportif" on public.sport_profiles;
create policy "Les utilisateurs gèrent leur propre profil sportif"
  on public.sport_profiles for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- Tables stub — posées maintenant pour ne pas casser l'architecture
-- plus tard, non utilisées par l'UI de cette itération.
-- ============================================================

create table if not exists public.training_programs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nom text not null,
  objectif text not null,
  status text not null default 'actif' check (status in ('actif', 'termine', 'archive')),
  created_at timestamptz not null default now()
);

alter table public.training_programs enable row level security;
drop policy if exists "Les utilisateurs gèrent leurs propres programmes" on public.training_programs;
create policy "Les utilisateurs gèrent leurs propres programmes"
  on public.training_programs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  program_id uuid not null references public.training_programs (id) on delete cascade,
  nom text not null,
  objectif_seance text,
  ordre int not null default 0,
  semaine int not null default 1
);

alter table public.training_sessions enable row level security;
drop policy if exists "Les utilisateurs gèrent les séances de leurs programmes" on public.training_sessions;
create policy "Les utilisateurs gèrent les séances de leurs programmes"
  on public.training_sessions for all
  using (
    exists (
      select 1 from public.training_programs p
      where p.id = training_sessions.program_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.training_programs p
      where p.id = training_sessions.program_id and p.user_id = auth.uid()
    )
  );

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  groupe_musculaire text,
  equipement_requis text[] not null default '{}',
  description text,
  video_url text
);

alter table public.exercises enable row level security;
drop policy if exists "Le catalogue d'exercices est lisible par tous les utilisateurs connectés" on public.exercises;
create policy "Le catalogue d'exercices est lisible par tous les utilisateurs connectés"
  on public.exercises for select
  using (auth.role() = 'authenticated');

create table if not exists public.session_exercises (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.training_sessions (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id),
  series int not null default 3,
  repetitions int not null default 10,
  temps_repos_sec int not null default 60,
  ordre int not null default 0
);

alter table public.session_exercises enable row level security;
drop policy if exists "Les utilisateurs gèrent les exercices de leurs séances" on public.session_exercises;
create policy "Les utilisateurs gèrent les exercices de leurs séances"
  on public.session_exercises for all
  using (
    exists (
      select 1 from public.training_sessions s
      join public.training_programs p on p.id = s.program_id
      where s.id = session_exercises.session_id and p.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.training_sessions s
      join public.training_programs p on p.id = s.program_id
      where s.id = session_exercises.session_id and p.user_id = auth.uid()
    )
  );

create table if not exists public.session_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid references public.training_sessions (id),
  date timestamptz not null default now(),
  difficulte text check (difficulte in ('facile', 'correcte', 'difficile', 'tres_difficile')),
  energie int check (energie between 1 and 5),
  douleur text,
  commentaire text,
  statut text not null default 'en_cours' check (statut in ('en_cours', 'termine'))
);

alter table public.session_logs enable row level security;
drop policy if exists "Les utilisateurs gèrent leur propre historique de séances" on public.session_logs;
create policy "Les utilisateurs gèrent leur propre historique de séances"
  on public.session_logs for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create table if not exists public.set_logs (
  id uuid primary key default gen_random_uuid(),
  session_log_id uuid not null references public.session_logs (id) on delete cascade,
  session_exercise_id uuid not null references public.session_exercises (id),
  serie_numero int not null,
  repetitions_realisees int,
  poids_kg numeric,
  termine boolean not null default false
);

alter table public.set_logs enable row level security;
drop policy if exists "Les utilisateurs gèrent leurs propres séries réalisées" on public.set_logs;
create policy "Les utilisateurs gèrent leurs propres séries réalisées"
  on public.set_logs for all
  using (
    exists (
      select 1 from public.session_logs sl
      where sl.id = set_logs.session_log_id and sl.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.session_logs sl
      where sl.id = set_logs.session_log_id and sl.user_id = auth.uid()
    )
  );

create table if not exists public.progress_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type in ('face', 'profil_gauche', 'profil_droit', 'dos')),
  storage_path text not null,
  week_label int not null,
  taken_at timestamptz not null default now(),
  -- Réservé à une future analyse de composition corporelle par IA.
  -- Non utilisé et non affiché en V1.
  ai_analysis jsonb
);

alter table public.progress_photos enable row level security;
drop policy if exists "Les utilisateurs gèrent leurs propres photos de progression" on public.progress_photos;
create policy "Les utilisateurs gèrent leurs propres photos de progression"
  on public.progress_photos for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

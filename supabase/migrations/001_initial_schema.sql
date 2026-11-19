-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  role text not null check (role in ('red_team', 'blue_team')),
  xp integer default 0,
  level integer default 1,
  skill_points integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Missions table
create table public.missions (
  id uuid default uuid_generate_v4() primary key,
  role text not null check (role in ('red_team', 'blue_team', 'tutorial')),
  map_type text not null check (map_type in ('corporate', 'cloud', 'ot', 'home', 'mobile')),
  difficulty integer not null check (difficulty between 1 and 5),
  title text not null,
  description text,
  steps jsonb not null default '[]',
  flags jsonb not null default '[]',
  xp_reward integer not null default 100,
  seed text not null,
  seed_hmac text not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- User mission progress
create table public.progress (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  mission_id uuid references public.missions(id) on delete cascade not null,
  current_step integer default 0,
  completed_steps jsonb default '[]',
  submitted_flags jsonb default '[]',
  xp_earned integer default 0,
  completed boolean default false,
  completed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (user_id, mission_id)
);

-- Skill tree unlocks
create table public.skills (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  tree text not null check (tree in ('recon', 'exploit', 'persist', 'exfil', 'monitor', 'detect', 'respond', 'forensics')),
  node_id text not null,
  unlocked_at timestamptz default now(),
  unique (user_id, tree, node_id)
);

-- Procedural devices (generated per mission seed)
create table public.devices (
  id uuid default uuid_generate_v4() primary key,
  mission_seed text not null,
  device_type text not null,
  ip text not null,
  hostname text,
  open_ports integer[] default '{}',
  services jsonb default '{}',
  vulnerabilities jsonb default '[]',
  credentials jsonb default '[]',
  position jsonb not null,
  created_at timestamptz default now()
);

-- Leaderboards
create table public.leaderboards (
  id uuid default uuid_generate_v4() primary key,
  role text not null check (role in ('red_team', 'blue_team')),
  user_id uuid references public.profiles(id) on delete cascade not null,
  xp integer not null,
  level integer not null,
  updated_at timestamptz default now(),
  unique (role, user_id)
);

-- Indexes
create index idx_missions_role on public.missions(role);
create index idx_progress_user on public.progress(user_id);
create index idx_skills_user on public.skills(user_id);
create index idx_devices_seed on public.devices(mission_seed);
create index idx_leaderboards_role_xp on public.leaderboards(role, xp desc);

-- RLS Policies
alter table public.profiles enable row level security;
alter table public.missions enable row level security;
alter table public.progress enable row level security;
alter table public.skills enable row level security;
alter table public.devices enable row level security;
alter table public.leaderboards enable row level security;

-- Profiles: users read all, write own
create policy "profiles_select_all" on public.profiles for select using (true);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

-- Missions: all authenticated users read matching role
create policy "missions_select_role" on public.missions for select using (
  auth.role() = 'authenticated' and
  (role = 'tutorial' or role = (select role from public.profiles where id = auth.uid()))
);

-- Progress: users read/write own
create policy "progress_select_own" on public.progress for select using (auth.uid() = user_id);
create policy "progress_insert_own" on public.progress for insert with check (auth.uid() = user_id);
create policy "progress_update_own" on public.progress for update using (auth.uid() = user_id);

-- Skills: users read/write own
create policy "skills_select_own" on public.skills for select using (auth.uid() = user_id);
create policy "skills_insert_own" on public.skills for insert with check (auth.uid() = user_id);

-- Devices: read by mission seed (validated in edge function)
create policy "devices_select_seed" on public.devices for select using (
  auth.role() = 'authenticated' and
  mission_seed in (select seed from public.missions where id in (select mission_id from public.progress where user_id = auth.uid()))
);

-- Leaderboards: all read, system writes
create policy "leaderboards_select_all" on public.leaderboards for select using (true);

-- Updated_at trigger
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger profiles_updated_at before update on public.profiles for each row execute function public.handle_updated_at();
create trigger missions_updated_at before update on public.missions for each row execute function public.handle_updated_at();
create trigger progress_updated_at before update on public.progress for each row execute function public.handle_updated_at();
create trigger leaderboards_updated_at before update on public.leaderboards for each row execute function public.handle_updated_at();
---
type: plan
date: 2026-11-19
tags:
  - plan
  - proyecto
  - juego-web
  - phase0
ai-first: true
---

> [!info]- For future agent
> This plan implements Phase 0 Foundation for the CyberSec FPS browser game. It sets up the monorepo, CI/CD, Supabase project (Auth, Database, Edge Functions), Row Level Security, and Vercel deployment. The goal is a working foundation ready for Phase 1 3D development. Key decisions: React + R3F + Vite on Vercel, Supabase for Auth/DB/Edge Functions, Zustand for state, xterm.js for terminal. All on free tiers.

# Juego Web Phase 0 Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Initialize the full-stack project with repo, CI/CD, Supabase project (Auth, Database, Edge Functions), Row Level Security, and Vercel deployment - ready for Phase 1 3D development.

**Architecture:** Monorepo with `apps/web` (React + R3F + Vite) and `supabase/` (Edge Functions, migrations, config). Supabase handles Auth, PostgREST, Realtime, and Edge Functions. Vercel serves static build.

**Tech Stack:** React 18, TypeScript, Vite, @react-three/fiber, @react-three/drei, Zustand, xterm.js, Supabase (PostgreSQL, Auth, Edge Functions, Realtime), Vercel, GitHub Actions.

**Spec:** proyectos/juego-web.md (design doc from brainstorming)

## Global Constraints

- Vercel Hobby: 100GB bandwidth/mes, 12s function timeout, 50MB bundle
- Supabase Free: 500MB DB, 2GB bandwidth, 50K MAU Auth, Edge Functions 2M invocaciones
- Node.js >= 20, pnpm >= 9
- TypeScript strict mode, no `any`
- ESLint + Prettier + Husky pre-commit
- Conventional commits, semantic-release
- COOP/COEP headers for SharedArrayBuffer (xterm.js webgl addon)
- No tarjeta de crédito: solo tiers gratuitos

## Review Focus

1. **Supabase Auth JWT validation in Edge Functions** - invalid/expired tokens must return 401, not 500
2. **RLS policies on all tables** - unauthenticated access must be denied, users only see own data
3. **Vercel build output** - static export must include all assets, no SSR dependencies
4. **Edge Function cold starts** - functions must be <50KB, import minimal deps
5. **Environment variable handling** - no secrets in client bundle, only `VITE_*` exposed

---

### Task 1: Initialize Monorepo Structure

**Files:**
- Create: `package.json` (root)
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `.editorconfig`
- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/App.tsx`
- Create: `apps/web/src/vite-env.d.ts`
- Create: `supabase/config.toml`
- Create: `supabase/migrations/001_initial_schema.sql`
- Create: `supabase/functions/_shared/cors.ts`
- Create: `supabase/functions/_shared/supabase.ts`
- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/cd.yml`
- Create: `vercel.json`

**Interfaces:**
- Consumes: (none - first task)
- Produces: Monorepo scaffolding, build configs, CI/CD pipelines

- [ ] **Step 1: Write root package.json with workspaces**

```json
{
  "name": "juego-web",
  "private": true,
  "scripts": {
    "dev": "pnpm --filter web dev",
    "build": "pnpm --filter web build",
    "lint": "pnpm --filter web lint",
    "typecheck": "pnpm --filter web typecheck",
    "test": "pnpm --filter web test"
  },
  "devDependencies": {
    "typescript": "^5.5.0",
    "eslint": "^9.0.0",
    "prettier": "^3.3.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0"
  },
  "packageManager": "pnpm@9.0.0"
}
```

- [ ] **Step 2: Create pnpm-workspace.yaml**

```yaml
packages:
  - apps/*
  - supabase/functions/*
```

- [ ] **Step 3: Create tsconfig.base.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "baseUrl": ".",
    "paths": {
      "@/*": ["apps/web/src/*"]
    }
  }
}
```

- [ ] **Step 4: Create apps/web/package.json**

```json
{
  "name": "@juego-web/web",
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src --ext ts,tsx",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "@react-three/fiber": "^8.16.0",
    "@react-three/drei": "^9.100.0",
    "three": "^0.165.0",
    "zustand": "^4.5.0",
    "xterm": "^5.3.0",
    "@xterm/addon-fit": "^0.8.0",
    "@xterm/addon-webgl": "^0.16.0",
    "@xterm/addon-search": "^0.13.0",
    "@supabase/supabase-js": "^2.43.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/three": "^0.165.0",
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^5.3.0",
    "typescript": "^5.5.0",
    "vitest": "^1.6.0",
    "@testing-library/react": "^15.0.0",
    "@testing-library/jest-dom": "^6.4.0",
    "jsdom": "^24.0.0"
  }
}
```

- [ ] **Step 5: Create apps/web/vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three', '@react-three/fiber', '@react-three/drei'],
          xterm: ['xterm', '@xterm/addon-fit', '@xterm/addon-webgl', '@xterm/addon-search'],
          supabase: ['@supabase/supabase-js'],
        },
      },
    },
  },
  server: {
    port: 3000,
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
    },
  },
})
```

- [ ] **Step 6: Create apps/web/index.html**

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="CyberSec FPS - Aprende ciberseguridad jugando" />
    <title>CyberSec FPS</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Create apps/web/src/main.tsx**

```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
```

- [ ] **Step 8: Create apps/web/src/App.tsx (minimal placeholder)**

```tsx
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a0f' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#00ff88', fontFamily: 'monospace' }}>
        CyberSec FPS - Phase 0 Foundation
      </div>
    </div>
  )
}
```

- [ ] **Step 9: Create apps/web/src/vite-env.d.ts**

```typescript
/// <reference types="vite/client" />
/// <reference types="@supabase/supabase-js" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
```

- [ ] **Step 10: Create supabase/config.toml**

```toml
project_id = "juego-web"

[api]
enabled = true
port = 54321

[db]
port = 54322

[auth]
enabled = true
port = 54323
jwt_expiry = 3600
refresh_token_rotation_enabled = true
reuse_interval = 10

[functions]
enabled = true
port = 54324
verify_jwt = true

[realtime]
enabled = true
port = 54325

[storage]
enabled = false
```

- [ ] **Step 11: Create supabase/migrations/001_initial_schema.sql**

```sql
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
  position jsonb not null, -- {x, y, z}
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
```

- [ ] **Step 12: Create supabase/functions/_shared/cors.ts**

```typescript
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT, DELETE',
}

export function handleCors(req: Request): Response | null {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  return null
}
```

- [ ] **Step 13: Create supabase/functions/_shared/supabase.ts**

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

export function getSupabaseClient(req: Request) {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    {
      global: { headers: { Authorization: req.headers.get('Authorization')! } },
      auth: { persistSession: false },
    }
  )
}

export async function verifyAuth(req: Request) {
  const supabase = getSupabaseClient(req)
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) throw new Error('Unauthorized')
  return { supabase, user }
}
```

- [ ] **Step 14: Create .github/workflows/ci.yml**

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'
  PNPM_VERSION: '9'

jobs:
  lint-and-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm test

  supabase-lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
      - run: supabase db lint --config-file supabase/config.toml

  build-web:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: ${{ env.PNPM_VERSION }}
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - uses: actions/upload-artifact@v4
        with:
          name: web-dist
          path: apps/web/dist
          retention-days: 1
```

- [ ] **Step 15: Create .github/workflows/cd.yml**

```yaml
name: CD

on:
  push:
    branches: [main]

jobs:
  deploy-vercel:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
        with:
          version: '9'
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
        env:
          VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}

  deploy-supabase:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
      - run: supabase link --project-ref ${{ secrets.SUPABASE_PROJECT_REF }}
      - run: supabase db push
      - run: supabase functions deploy --project-ref ${{ secrets.SUPABASE_PROJECT_REF }}
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
          SUPABASE_SERVICE_ROLE_KEY: ${{ secrets.SUPABASE_SERVICE_ROLE_KEY }}
```

- [ ] **Step 16: Create vercel.json**

```json
{
  "buildCommand": "pnpm build",
  "outputDirectory": "apps/web/dist",
  "devCommand": "pnpm dev",
  "installCommand": "pnpm install",
  "framework": "vite",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Cross-Origin-Opener-Policy", "value": "same-origin" },
        { "key": "Cross-Origin-Embedder-Policy", "value": "require-corp" }
      ]
    }
  ],
  "env": {
    "VITE_SUPABASE_URL": "@supabase-url",
    "VITE_SUPABASE_ANON_KEY": "@supabase-anon-key"
  }
}
```

- [ ] **Step 17: Create .gitignore**

```
node_modules
dist
build
.env
.env.local
.env.*.local
*.log
.DS_Store
coverage
.vercel
.turbo
.supabase
*.tsbuildinfo
```

- [ ] **Step 18: Create .editorconfig**

```
root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.{md,json,yml,yaml}]
indent_size = 2
```

- [ ] **Step 19: Run pnpm install and verify build**

```bash
pnpm install
pnpm build
```

Expected: Build succeeds, `apps/web/dist` generated with `index.html` and assets.

- [ ] **Step 20: Commit**

```bash
git add .
git commit -m "chore: init monorepo with web app, supabase, CI/CD"
```

---

### Task 2: Supabase Project Setup & Local Development

**Files:**
- Modify: `supabase/config.toml` (add local ports)
- Create: `.env.example`
- Create: `apps/web/src/lib/supabase.ts`
- Create: `apps/web/src/hooks/useAuth.ts`

**Interfaces:**
- Consumes: Task 1 (monorepo, migrations, config)
- Produces: Local Supabase stack running, client library configured, auth hook

- [ ] **Step 1: Create .env.example**

```env
# Client (Vite exposes VITE_*)
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=your-anon-key

# Server (Edge Functions)
SUPABASE_URL=http://localhost:54321
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

- [ ] **Step 2: Create apps/web/src/lib/supabase.ts**

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase env vars')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
})

export type { Session, User } from '@supabase/supabase-js'
```

- [ ] **Step 3: Create apps/web/src/hooks/useAuth.ts**

```typescript
import { useEffect, useState } from 'react'
import { supabase, type Session, type User } from '@/lib/supabase'

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      setUser(session?.user ?? null)
      setLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, username: string, role: 'red_team' | 'blue_team') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, role },
      },
    })
    return { data, error }
  }

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    return { error }
  }

  return { session, user, loading, signUp, signIn, signOut }
}
```

- [ ] **Step 4: Start local Supabase and apply migrations**

```bash
supabase start
supabase db reset
```

Expected: Local stack running on ports 54321-54325, migrations applied, anon/service keys printed.

- [ ] **Step 5: Verify local dev works**

```bash
pnpm dev
```

Open http://localhost:3000 - placeholder app loads, no console errors.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: add supabase client, auth hook, local dev config"
```

---

### Task 3: Auth UI & Role Selection Onboarding

**Files:**
- Create: `apps/web/src/components/Auth/AuthForm.tsx`
- Create: `apps/web/src/components/Auth/RoleSelection.tsx`
- Create: `apps/web/src/components/Auth/index.ts`
- Create: `apps/web/src/pages/Login.tsx`
- Create: `apps/web/src/pages/Register.tsx`
- Create: `apps/web/src/pages/Onboarding.tsx`
- Create: `apps/web/src/router.tsx`
- Modify: `apps/web/src/App.tsx`

**Interfaces:**
- Consumes: Task 2 (supabase client, useAuth hook)
- Produces: Complete auth flow - login, register, role selection → profile created

- [ ] **Step 1: Create apps/web/src/router.tsx**

```tsx
import { createBrowserRouter } from 'react-router-dom'
import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Onboarding from '@/pages/Onboarding'
import Game from '@/pages/Game' // placeholder for Phase 1

export const router = createBrowserRouter([
  { path: '/login', element: <Login /> },
  { path: '/register', element: <Register /> },
  { path: '/onboarding', element: <Onboarding /> },
  { path: '/game', element: <Game /> },
  { path: '/', element: <Navigate to="/game" replace /> },
])
```

- [ ] **Step 2: Add react-router-dom to web package.json dependencies**

```bash
pnpm add react-router-dom @types/react-router-dom
```

- [ ] **Step 3: Create apps/web/src/pages/Login.tsx**

```tsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const { error } = await signIn(email, password)
    if (error) setError(error.message)
    else navigate('/game')
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Iniciar Sesión</h2>
      {error && <div className="error">{error}</div>}
      <div>
        <label>Email: <input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      </div>
      <div>
        <label>Contraseña: <input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
      </div>
      <button type="submit">Entrar</button>
      <p>¿No tienes cuenta? <Link to="/register">Regístrate</Link></p>
    </form>
  )
}
```

- [ ] **Step 4: Create apps/web/src/pages/Register.tsx**

```tsx
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function Register() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const { error } = await signUp(email, password, username, 'red_team') // role temp, changed in onboarding
    if (error) setError(error.message)
    else navigate('/onboarding')
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form">
      <h2>Crear Cuenta</h2>
      {error && <div className="error">{error}</div>}
      <div>
        <label>Usuario: <input type="text" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} maxLength={20} /></label>
      </div>
      <div>
        <label>Email: <input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
      </div>
      <div>
        <label>Contraseña: <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} /></label>
      </div>
      <button type="submit">Registrar</button>
      <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </form>
  )
}
```

- [ ] **Step 5: Create apps/web/src/pages/Onboarding.tsx**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/hooks/useAuth'

export default function Onboarding() {
  const [role, setRole] = useState<'red_team' | 'blue_team'>('red_team')
  const [saving, setSaving] = useState(false)
  const { user } = useAuth()
  const navigate = useNavigate()

  const handleComplete = async () => {
    if (!user) return
    setSaving(true)
    const { error } = await supabase
      .from('profiles')
      .upsert({ id: user.id, username: user.user_metadata.username, role })
    if (!error) navigate('/game')
    setSaving(false)
  }

  return (
    <div className="onboarding">
      <h2>Elige tu bando</h2>
      <div className="role-cards">
        <button
          className={role === 'red_team' ? 'selected' : ''}
          onClick={() => setRole('red_team')}
        >
          <h3>🔴 Red Team</h3>
          <p>Atacante: Recon, Exploit, Persistencia, Exfiltración</p>
        </button>
        <button
          className={role === 'blue_team' ? 'selected' : ''}
          onClick={() => setRole('blue_team')}
        >
          <h3>🔵 Blue Team</h3>
          <p>Defensor: Monitor, Detección, Respuesta, Forense</p>
        </button>
      </div>
      <button onClick={handleComplete} disabled={saving}>
        {saving ? 'Guardando...' : 'Comenzar'}
      </button>
    </div>
  )
}
```

- [ ] **Step 6: Create apps/web/src/pages/Game.tsx (placeholder)**

```tsx
export default function Game() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#0a0a0f', color: '#00ff88', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace' }}>
      Game - Phase 1 coming soon
    </div>
  )
}
```

- [ ] **Step 7: Modify apps/web/src/App.tsx to use router**

```tsx
import { RouterProvider } from 'react-router-dom'
import { router } from '@/router'

export default function App() {
  return <RouterProvider router={router} />
}
```

- [ ] **Step 8: Add basic CSS for auth forms**

```css
/* apps/web/src/index.css */
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: system-ui, sans-serif; background: #0a0a0f; color: #e0e0e0; }
.auth-form, .onboarding { max-width: 400px; margin: 100px auto; padding: 2rem; background: #12121a; border-radius: 8px; border: 1px solid #2a2a3a; }
.auth-form h2, .onboarding h2 { text-align: center; margin-bottom: 1.5rem; color: #00ff88; }
.auth-form label { display: block; margin-bottom: 1rem; }
.auth-form input { width: 100%; padding: 0.75rem; background: #0a0a0f; border: 1px solid #2a2a3a; border-radius: 4px; color: #e0e0e0; margin-top: 0.25rem; }
.auth-form button { width: 100%; padding: 0.75rem; background: #00ff88; color: #0a0a0f; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; margin-top: 1rem; }
.auth-form button:hover { background: #00cc6a; }
.auth-form .error { color: #ff4444; margin-bottom: 1rem; text-align: center; }
.auth-form p { text-align: center; margin-top: 1rem; }
.onboarding .role-cards { display: flex; gap: 1rem; margin: 1.5rem 0; }
.onboarding .role-cards button { flex: 1; padding: 1.5rem; background: #12121a; border: 2px solid #2a2a3a; border-radius: 8px; cursor: pointer; text-align: left; color: #e0e0e0; }
.onboarding .role-cards button.selected { border-color: #00ff88; background: #0a1a0f; }
.onboarding .role-cards h3 { margin-bottom: 0.5rem; }
.onboarding .role-cards p { font-size: 0.875rem; color: #888; }
.onboarding button:last-child { width: 100%; padding: 0.75rem; background: #00ff88; color: #0a0a0f; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; }
.onboarding button:last-child:disabled { background: #555; cursor: not-allowed; }
```

- [ ] **Step 9: Test auth flow locally**

```bash
pnpm dev
```

1. Register → redirects to /onboarding
2. Select role → creates profile → redirects to /game
3. Login with existing user → redirects to /game

- [ ] **Step 10: Commit**

```bash
git add .
git commit -m "feat: auth UI with login, register, role selection onboarding"
```

---

### Task 4: Seed Missions & Verify RLS

**Files:**
- Create: `supabase/seed.sql`
- Create: `supabase/functions/missions/index.ts`
- Create: `supabase/functions/missions/get.ts`
- Create: `supabase/functions/missions/list.ts`

**Interfaces:**
- Consumes: Task 1 (schema, RLS), Task 2 (local supabase)
- Produces: 3 seeded missions (tutorial, red, blue), Edge Functions for mission CRUD, RLS verified

- [ ] **Step 1: Create supabase/seed.sql**

```sql
-- HMAC key for seed signing (in production: use secret, here: fixed for dev)
-- seed_hmac = HMAC_SHA256(seed, 'dev-secret-key')

-- Tutorial mission (both roles)
insert into public.missions (role, map_type, difficulty, title, description, steps, flags, xp_reward, seed, seed_hmac)
values (
  'tutorial', 'corporate', 1,
  'Primeros Pasos',
  'Aprende a moverte, interactuar con dispositivos y usar la terminal.',
  '[{"id": "move", "type": "move", "target": "workstation-1", "description": "Muévete hacia la workstation marcada"}, {"id": "interact", "type": "interact", "target": "workstation-1", "description": "Haz clic en la workstation para abrir la terminal"}, {"id": "command", "type": "command", "target": "workstation-1", "command": "ls", "description": "Ejecuta ls para ver archivos"}, {"id": "flag", "type": "submit_flag", "target": "workstation-1", "flag": "flag{tutorial_complete}", "description": "Envía la bandera encontrada"}]',
  '[{"id": "tutorial_flag", "flag_hash": "$argon2id$v=19$m=65536,t=3,p=4$...", "xp": 50}]',
  100,
  'tutorial-seed-001',
  'hmac-tutorial-seed-001-dev'
);

-- Red Team mission
insert into public.missions (role, map_type, difficulty, title, description, steps, flags, xp_reward, seed, seed_hmac)
values (
  'red_team', 'corporate', 2,
  'Reconocimiento Inicial',
  'Realiza reconocimiento de la red corporativa y encuentra la workstation vulnerable.',
  '[{"id": "recon", "type": "command", "target": "router-1", "command": "nmap -sS 192.168.1.0/24", "description": "Escanea la red para descubrir hosts"}, {"id": "enum", "type": "command", "target": "workstation-1", "command": "nmap -sV -p 445 192.168.1.50", "description": "Enumera servicios en la workstation objetivo"}, {"id": "exploit", "type": "command", "target": "workstation-1", "command": "msfconsole -x 'use exploit/windows/smb/ms17_010_eternalblue; set RHOSTS 192.168.1.50; run'", "description": "Explotación EternalBlue"}, {"id": "flag", "type": "submit_flag", "target": "workstation-1", "flag": "flag{eternalblue_pwned}", "description": "Envía la bandera del sistema comprometido"}]',
  '[{"id": "red_flag_1", "flag_hash": "$argon2id$v=19$m=65536,t=3,p=4$...", "xp": 150}]',
  250,
  'red-seed-001',
  'hmac-red-seed-001-dev'
);

-- Blue Team mission
insert into public.missions (role, map_type, difficulty, title, description, steps, flags, xp_reward, seed, seed_hmac)
values (
  'blue_team', 'corporate', 2,
  'Detección de Intrusión',
  'Analiza logs y detecta el escaneo de puertos en la red.',
  '[{"id": "monitor", "type": "command", "target": "siem-1", "command": "tail -f /var/log/suricata/eve.json | jq \"select(.alert)\"", "description": "Monitoriza alertas de Suricata en tiempo real"}, {"id": "analyze", "type": "command", "target": "siem-1", "command": "grep \"ET SCAN\" /var/log/suricata/eve.json | head -20", "description": "Busca firmas de escaneo de puertos"}, {"id": "investigate", "type": "command", "target": "workstation-1", "command": "lastb | head -20", "description": "Revisa intentos de login fallidos"}, {"id": "flag", "type": "submit_flag", "target": "siem-1", "flag": "flag{scan_detected_192_168_1_100}", "description": "Envía la IP del atacante detectado"}]',
  '[{"id": "blue_flag_1", "flag_hash": "$argon2id$v=19$m=65536,t=3,p=4$...", "xp": 150}]',
  250,
  'blue-seed-001',
  'hmac-blue-seed-001-dev'
);
```

- [ ] **Step 2: Apply seed**

```bash
supabase db reset --seed
```

- [ ] **Step 3: Create supabase/functions/missions/list.ts**

```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { handleCors } from '../_shared/cors.ts'
import { verifyAuth, getSupabaseClient } from '../_shared/supabase.ts'

serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  try {
    const { supabase, user } = await verifyAuth(req)
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    const { data: missions, error } = await supabase
      .from('missions')
      .select('id, role, map_type, difficulty, title, description, xp_reward, seed')
      .or(`role.eq.${profile.role},role.eq.tutorial`)
      .order('difficulty')

    if (error) throw error

    return new Response(JSON.stringify({ missions }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
```

- [ ] **Step 4: Create supabase/functions/missions/get.ts**

```typescript
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { handleCors } from '../_shared/cors.ts'
import { verifyAuth, getSupabaseClient } from '../_shared/supabase.ts'

serve(async (req) => {
  const cors = handleCors(req)
  if (cors) return cors

  try {
    const { supabase, user } = await verifyAuth(req)
    const url = new URL(req.url)
    const missionId = url.pathname.split('/').pop()

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    const { data: mission, error } = await supabase
      .from('missions')
      .select('*')
      .eq('id', missionId)
      .single()

    if (error || !mission) throw new Error('Mission not found')

    // Verify role access
    if (mission.role !== 'tutorial' && mission.role !== profile.role) {
      throw new Error('Unauthorized for this mission')
    }

    // Verify seed HMAC (anti-tamper)
    const expectedHmac = await crypto.subtle.sign(
      'HMAC',
      await crypto.subtle.importKey('raw', new TextEncoder().encode('dev-secret-key'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
      new TextEncoder().encode(mission.seed)
    )
    const expectedHex = Array.from(new Uint8Array(expectedHmac)).map(b => b.toString(16).padStart(2, '0')).join('')
    if (expectedHex !== mission.seed_hmac) {
      throw new Error('Seed validation failed')
    }

    // Get user progress
    const { data: progress } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('mission_id', missionId)
      .single()

    return new Response(JSON.stringify({ mission, progress }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: e.message }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
```

- [ ] **Step 5: Deploy functions locally and test**

```bash
supabase functions serve missions/list missions/get --env-file .env.local
```

Test with curl:
```bash
curl -H "Authorization: Bearer <anon-key>" http://localhost:54321/functions/v1/missions/list
curl -H "Authorization: Bearer <user-jwt>" http://localhost:54321/functions/v1/missions/get/<mission-id>
```

- [ ] **Step 6: Verify RLS with different users**

Create two test users (red_team, blue_team), verify each only sees their role missions + tutorial.

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: seed missions, edge functions for list/get, RLS verified"
```

---

### Task 5: Vercel Production Deploy & Environment Config

**Files:**
- Modify: `vercel.json` (add production env)
- Create: `.env.production.example`
- Create: `supabase/.env.production.example`

**Interfaces:**
- Consumes: Task 1 (vercel.json), Task 3 (auth working locally)
- Produces: Production deployment on Vercel, Supabase project linked, env vars configured

- [ ] **Step 1: Create Supabase project on supabase.com**
- Get: Project URL, anon key, service role key, project ref

- [ ] **Step 2: Link local to remote**

```bash
supabase link --project-ref <project-ref>
supabase db push
supabase functions deploy
```

- [ ] **Step 3: Configure Vercel project**
- Connect GitHub repo
- Add environment variables:
  - `VITE_SUPABASE_URL` = Supabase project URL
  - `VITE_SUPABASE_ANON_KEY` = Supabase anon key
- Deploy

- [ ] **Step 4: Verify production deploy**

Visit Vercel URL:
1. Register new user → onboarding → game placeholder loads
2. Login existing user → game placeholder loads
3. Check browser console: no errors, COOP/COEP headers present

- [ ] **Step 5: Create .env.production.example**

```env
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

- [ ] **Step 6: Create supabase/.env.production.example**

```env
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>
```

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "chore: production deploy configured, Vercel + Supabase linked"
```

---

## Plan Complete

**Saved to:** `docs/superpowers/plans/2026-11-19-juego-web-phase0-foundation.md`

**Next:** Phase 1 - Core 3D (R3F scene, procedural map, first-person controls, device interaction)

**Execution approach:** Please review the plan. Which approach would you prefer?

- **Subagent-driven** - Fresh subagent per task + reviewer. Most thorough; costs context per task.
- **Native** - I implement all tasks in this session, then one final review. Cheapest/fastest.

For this plan I recommend **Native**, because tasks are sequential with tight interface dependencies (each task's output is next task's input), and the monorepo setup is straightforward with low risk of shipped mistakes.
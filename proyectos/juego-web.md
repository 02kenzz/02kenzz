---
type: note
date: 2026-11-19
tags:
  - proyecto
  - juego
  - ciberseguridad
  - red-team
  - blue-team
  - threejs
  - react
  - supabase
  - vercel
ai-first: true
source: mcp
---

## For future agent
CyberSec FPS browser game: Red Team vs Blue Team, procedural 3D maps, realistic terminal simulation, skill trees, Supabase + Vercel free tiers

# Juego Web - CyberSec FPS Browser Game

**For future agent:** This is a browser-based first-person 3D cybersecurity learning game where players choose Red Team (attacker) or Blue Team (defender) roles, complete single-player missions in procedurally generated maps, use a realistic simulated terminal with real commands, and progress through skill trees. Built as a full-stack app targeting free tiers (Vercel + Supabase) with freemium potential.

## Stack Confirmado
- **Frontend**: React 18 + TypeScript + Vite → Vercel (Static)
- **3D**: @react-three/fiber + @react-three/drei
- **Estado**: Zustand
- **Terminal**: xterm.js + addons (fit, webgl, search)
- **Backend**: Supabase Edge Functions (Deno) - Auth, DB, Logic, Realtime
- **Database**: Supabase PostgreSQL (Free tier: 500MB)
- **Auth**: Supabase Auth (email, OAuth, magic link) + role claim (red_team/blue_team)

## Arquitectura

### Frontend (Vercel Static)
- React 18 + TypeScript + Vite
- @react-three/fiber + @react-three/drei
- zustand (estado global: player, mission, inventory, skills)
- Escena: ProceduralMap (corporate, cloud, ot, home, mobile)
- FirstPersonControls (PointerLock + WASD + touch)
- DeviceInteraction: raycast → camera lerp → TerminalOverlay
- HUD3D: three-mesh-ui (mission, XP, role, skill tree)
- Terminal: xterm.js + @xterm/addons
- Supabase Client (Auth + Realtime + PostgREST)

### Backend (Supabase Edge Functions - Deno)
- auth.ts: JWT verify, role claim (red_team/blue_team)
- missions.ts: CRUD misiones, progreso, flags, hints, XP
- terminal.ts: command parser (whitelist), output generator
- skills.ts: skill tree unlock, prerequisites, XP costs
- maps.ts: procedural seed → device graph, vulnerabilities
- anti-cheat.ts: rate limit, command validation, flag verify

### Database (Supabase PostgreSQL)
- profiles (id, username, role, xp, level, created_at)
- missions (id, role, map, difficulty, steps[], flags[], xp)
- progress (user_id, mission_id, step, completed_at, flag)
- skills (user_id, tree, node_id, unlocked_at)
- devices (map_seed, type, ip, vulns[], credentials[])
- leaderboards (role, xp, updated_at)

## Sistemas Clave

### 1. Procedural Maps (maps.ts Edge Function)
- Seed determinista por misión → grafo de dispositivos (router, server, workstation, IoT, camera, printer, PLC, cloud VM)
- Cada dispositivo: IP, puertos abiertos, servicios, vulnerabilidades (CVE simuladas), credenciales por defecto
- Red Team: recon → exploit → persist → exfil
- Blue Team: monitor → detect → respond → forensics

### 2. Terminal Simulada (terminal.ts Edge Function)
- xterm.js frontend → WebSocket a Edge Function
- Parser whitelist: 50+ comandos reales (nmap, msfconsole, sqlmap, hydra, john, hashcat, wireshark, volatility, bloodhound, impacket, crackmapexec, evil-winrm, etc.)
- Cada comando valida: misión actual, dispositivo target, step correcto → output simulado realista + flag si corresponde
- Anti-cheat: rate limit 30 req/min, validación server-side de flags (hash en DB), no output sensible en cliente

### 3. Skill Trees (4 ramas × 2 roles)
| Red Team | Blue Team |
|----------|-----------|
| Recon (nmap, enum, OSINT) | Monitor (SIEM, Zeek, Suricata) |
| Exploit (metasploit, CVE, web) | Detect (Sigma, YARA, EDR) |
| Persist (scheduled tasks, WMI, SSH keys) | Respond (containment, eradication) |
| Exfil (DNS, HTTPS, stego, cloud) | Forensics (memory, disk, log, malware) |
- Nodos: 5-8 por rama, prerequisites, XP cost exponencial
- Unlock desbloquea: nuevos comandos, hints gratis, dispositivos extra, cosmetics

### 4. Auth & Progression
- Supabase Auth: email/password, OAuth (GitHub, Google), magic link
- Role selection onboarding → `app_metadata.role = 'red_team' | 'blue_team'`
- XP por: mission complete (100-500), step complete (10-50), flag submit (20-100), daily login (10)
- Level = floor(sqrt(XP/100)) → unlock skill points

## Data Flow: Mission Play
1. User selects mission → GET /missions/:id (validates role match)
2. Frontend calls maps.ts(seed) → device graph + vulns
3. R3F renders map, devices clickable
4. Click device → camera lerp → TerminalOverlay mounts xterm.js
5. User types command → WebSocket → terminal.ts(command, context)
6. terminal.ts validates: whitelist, mission step, device target
7. Returns output + { flag?, xp?, next_step? }
8. Frontend renders output, updates HUD, checks mission complete
9. Complete → POST /progress → XP, level up check, skill points

## Security & Anti-Cheat
- Supabase RLS: policies por `auth.uid()` en todas las tablas
- Edge Functions: `verify_jwt` middleware, rate limit per IP+user
- Flags: stored as argon2 hash en DB, verify server-side only
- Commands: whitelist estricta, no shell execution, output generado
- Procedural seeds: firmados (HMAC) para impedir tampering localStorage

## Fases de Desarrollo

| Phase | Scope | Target |
|-------|-------|--------|
| **0. Foundation** | Repo, CI, Supabase project, Auth, RLS, deploy Vercel | Semana 1 |
| **1. Core 3D** | R3F scene, procedural map (1 tipo), first-person controls, device click → camera lerp | Semana 2 |
| **2. Terminal** | xterm.js integration, WebSocket to Edge Function, command parser (20 comandos), output renderer | Semana 3 |
| **3. Missions** | Mission CRUD, progress tracking, flags, XP, 3 misiones (1 por rol + tutorial) | Semana 4 |
| **4. Skill Trees** | DB schema, unlock logic, UI 3D (three-mesh-ui), 4 ramas Red + 4 Blue | Semana 5 |
| **5. Maps Variety** | 5 map types procedural (corporate, cloud, ot, home, mobile), unique device graphs | Semana 6 |
| **6. Polish** | Tutorial, hints system, leaderboards, cosmetics, mobile touch controls, a11y | Semana 7 |
| **7. Launch** | Landing page, SEO, analytics, error tracking (Sentry), load test | Semana 8 |

## Riesgos y Mitigaciones
| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| R3F performance en móvil | Media | Alto | `useFrame` optimizado, `instancedMesh` para dispositivos, LOD, `React.memo` |
| Supabase Edge cold starts | Alta | Medio | Warmup cron, keep functions < 50KB, connection pooling |
| Terminal WebSocket reliability | Media | Alto | Reconnection exponencial, command queue local, optimistic UI |
| Command parser completeness | Alta | Medio | Empezar 20 core, expandir por demanda, tests automatizados |
| Cheating flags/XP | Baja | Alto | RLS + server validation + HMAC seeds + rate limits |

## Decisiones de Builder (Pendientes)
- [ ] State management: Zustand vs Jotai vs Redux Toolkit (pick: **Zustand** - simple, no boilerplate)
- [ ] 3D UI library: three-mesh-ui vs react-three/uikit vs custom (pick: **three-mesh-ui** - maintained, flexbox-like)
- [ ] Procedural generation: seedrandom vs mulberry32 vs custom (pick: **mulberry32** - fast, deterministic)
- [ ] Animation library: Framer Motion vs GSAP vs R3F native (pick: **R3F native + useAnimations** - zero deps)
- [ ] Testing: Vitest + Playwright + React Testing Library (standard)

## Constraints
- Vercel Hobby: 100GB bandwidth/mes, 12s function timeout, 50MB bundle
- Supabase Free: 500MB DB, 2GB bandwidth, 50K MAU Auth, Edge Functions 2M invocaciones
- Navegador: WebGL2, WASM, WebAssembly threads (SharedArrayBuffer → COOP/COEP headers)
- Sin tarjeta de crédito: todo en tiers gratuitos

## Goals / Non-Goals / Anti-Goals
| Goals | Non-Goals | Anti-Goals |
|-------|-----------|------------|
| MVP jugable en 6-8 semanas | Multijugador PvP/PvE | Pay-to-win |
| Shell simulado realista (whitelist 50+ comandos) | Contenedores Docker reales (fase 2) | Assets 3D externos (solo procedural) |
| Skill trees Red/Blue con 4 ramas c/u | Curso teórico largo sin práctica | Cheating trivial (validación server-side) |
| 5 mapas procedimentales distintos | Editor de mapas usuario | Vendor lock-in (Supabase portable a PostgreSQL) |

---

🔗 Relacionado: [[proyectos/publi-wexo]] [[Side Biz/Wexo App]]

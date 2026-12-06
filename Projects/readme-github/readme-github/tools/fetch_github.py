#!/usr/bin/env python3
"""Saca tus datos de GitHub y los guarda en data/profile.json y data/commits.txt.
Solo usa la libreria estandar de Python. Uso: python3 tools/fetch_github.py [usuario]
Variables: GITHUB_USER (o argumento), GITHUB_TOKEN (opcional, da mas limite y datos exactos).
Opcional: tools/config.json con {"bio": "texto"} para fijar la descripcion de la tarjeta ABOUT.
"""
import datetime as dt, json, os, sys, urllib.request

API = "https://api.github.com"
TOKEN = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN")

def _req(url, data=None):
    h = {"Accept": "application/vnd.github+json", "User-Agent": "profile-readme"}
    if TOKEN:
        h["Authorization"] = f"Bearer {TOKEN}"
    r = urllib.request.Request(url, data=data, headers=h)
    with urllib.request.urlopen(r, timeout=30) as resp:
        return json.load(resp)

def get(path):
    return _req(API + path)

def gql(query, variables):
    return _req(API + "/graphql", json.dumps({"query": query, "variables": variables}).encode())

def week_start(day):                       # domingo de esa semana
    return day - dt.timedelta(days=(day.weekday() + 1) % 7)

def build_calendar(counts, today, weeks=26):
    first = week_start(today) - dt.timedelta(weeks=weeks - 1)
    cal = []
    for w in range(weeks):
        col = []
        for d in range(7):
            day = first + dt.timedelta(days=7 * w + d)
            col.append(None if day > today else counts.get(day.isoformat(), 0))
        cal.append(col)
    return cal

def streaks(counts, today):
    best = run = 0
    for i in range(364, -1, -1):
        day = (today - dt.timedelta(days=i)).isoformat()
        run = run + 1 if counts.get(day, 0) > 0 else 0
        best = max(best, run)
    cur, i = 0, 0
    if counts.get(today.isoformat(), 0) == 0:
        i = 1                                # hoy aun puede no haber actividad
    while counts.get((today - dt.timedelta(days=i)).isoformat(), 0) > 0:
        cur += 1; i += 1
    return cur, best, sum(counts.get((today - dt.timedelta(days=i)).isoformat(), 0) for i in range(365))

def contributions_graphql(user):
    q = """query($l:String!){user(login:$l){contributionsCollection{totalCommitContributions
    totalPullRequestContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}"""
    c = gql(q, {"l": user})["data"]["user"]["contributionsCollection"]
    counts = {d["date"]: d["contributionCount"] for w in c["contributionCalendar"]["weeks"] for d in w["contributionDays"]}
    return counts, c["totalCommitContributions"], c["totalPullRequestContributions"]

def contributions_rest(user, repos, today):
    since = (today - dt.timedelta(days=364)).isoformat() + "T00:00:00Z"
    counts = {}
    for r in repos[:10]:
        try:
            for c in get(f"/repos/{user}/{r['name']}/commits?author={user}&since={since}&per_page=100"):
                day = c["commit"]["author"]["date"][:10]
                counts[day] = counts.get(day, 0) + 1
        except Exception as e:
            print("aviso:", r["name"], e, file=sys.stderr)
    try:
        prs = get(f"/search/issues?q=author:{user}+type:pr&per_page=1")["total_count"]
    except Exception:
        prs = 0
    return counts, sum(counts.values()), prs

def main():
    user = (sys.argv[1] if len(sys.argv) > 1 else os.environ.get("GITHUB_USER", "")).strip()
    if not user:
        sys.exit("Falta el usuario: python3 tools/fetch_github.py TU_USUARIO (o GITHUB_USER)")
    today = dt.datetime.now(dt.timezone.utc).date()
    u = get(f"/users/{user}")
    repos = [r for r in get(f"/users/{user}/repos?per_page=100&sort=pushed&type=owner") if not r.get("fork")]
    stars = sum(r["stargazers_count"] for r in repos)
    projects = [{"name": r["name"], "description": r.get("description"), "stars": r["stargazers_count"],
                 "language": r.get("language")} for r in repos[:6]]
    commits = []                              # ultimos commits para el monitor
    for r in repos[:6]:
        try:
            for c in get(f"/repos/{user}/{r['name']}/commits?author={user}&per_page=8"):
                commits.append((c["commit"]["author"]["date"], c["sha"][:7], c["commit"]["message"].splitlines()[0]))
        except Exception as e:
            print("aviso:", r["name"], e, file=sys.stderr)
    commits = [f"{s} {m}" for _, s, m in sorted(commits, reverse=True)[:8]]
    try:
        if not TOKEN:
            raise RuntimeError("sin token")
        counts, ncommits, nprs = contributions_graphql(user)
    except Exception as e:
        print("aviso: uso la API REST (", e, ")", file=sys.stderr)
        counts, ncommits, nprs = contributions_rest(user, repos, today)
    cur, best, year = streaks(counts, today)
    cfg = json.load(open(os.path.join(os.path.dirname(__file__), "config.json"))) if os.path.exists(os.path.join(os.path.dirname(__file__), "config.json")) else {}
    data = {"user": user, "name": u.get("name") or user, "bio": cfg.get("bio") or u.get("bio"),
            "followers": u["followers"], "public_repos": u["public_repos"], "stars": stars,
            "stats": {"commits": ncommits, "prs": nprs, "stars": stars, "best_streak": best},
            "projects": projects, "calendar": build_calendar(counts, today),
            "streak": {"current": cur, "best": best, "year": year}, "commits": commits}
    os.makedirs("data", exist_ok=True)
    try:                                       # tu foto de perfil, para pixelarla en la tarjeta ABOUT
        url = u["avatar_url"] + ("&" if "?" in u["avatar_url"] else "?") + "s=240"
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "profile-readme"}), timeout=30) as r:
            open("data/avatar.png", "wb").write(r.read())
    except Exception as e:
        print("aviso: no pude bajar el avatar (", e, ")", file=sys.stderr)
    json.dump(data, open("data/profile.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    open("data/commits.txt", "w", encoding="utf-8").write("\n".join(commits) + "\n")
    print(f"OK: data/profile.json ({len(projects)} proyectos, {len(commits)} commits)")

if __name__ == "__main__":
    main()

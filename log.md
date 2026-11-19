# Operation Log

This is a pointer file. Actual log entries live in per-day files under `Logs/`.

## Structure

```
Logs/
├── YYYY-MM-DD.md    ← one file per day
└── ...
```

## Per-Day File Format

Frontmatter:
```yaml
---
type: log
date: YYYY-MM-DD
ai-first: true
---
```

Entries (append-only):
```
**HH:MM** - action | description
```

## Entry Template

```markdown
**HH:MM** - action | description
```

## Example Entry

```markdown
**14:32** - init | Vault initialized with _CLAUDE.md, index.md, Logs/
**15:01** - decision | Chose Remotion for Publi Wexo video. [[proyectos/publi-wexo]]
**15:45** - task | Created storyboard draft. [[proyectos/publi-wexo]] #task/in-progress
```

---

*Do not write log entries directly in this file. Use `/obsidian-log` or append to `Logs/YYYY-MM-DD.md`.*
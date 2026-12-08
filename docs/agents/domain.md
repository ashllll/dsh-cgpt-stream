# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

This repository uses a **multi-context** domain-doc layout. Each subproject keeps its own `GLOSSARY.md`; a `GLOSSARY-MAP.md` at the repo root indexes them. Neither file exists yet. Create them lazily when the first real domain term is written; do not create empty placeholders during setup.

## Before exploring, read these

- **`GLOSSARY-MAP.md`** at the repo root if it exists: it points at one `GLOSSARY.md` per context. Read each one relevant to the topic.
- **`GLOSSARY.md`** in each context you touch.
- **`docs/adr/`** for system-wide decisions, and **`<context>/docs/adr/`** for context-scoped decisions in the area you're about to work in.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The `/domain-modeling` skill (reached via `/grill-with-docs` and `/improve-codebase-architecture`) creates them lazily when terms or decisions actually get resolved.

## File structure

Multi-context repo (this repo's layout):

```
/
├── GLOSSARY-MAP.md                    ← created with the first real glossary entry
├── docs/adr/                          ← system-wide decisions
└── <context>/                         ← e.g. plugins/dsh-cgpt-stream
    ├── GLOSSARY.md                    ← context-specific vocabulary
    └── docs/adr/                      ← context-specific decisions
```

The root `GLOSSARY-MAP.md` points at each context's glossary; context directories do not need to live under `src/`.

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal: either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders), but worth reopening because…_

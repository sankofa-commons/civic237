# Civic237 (`sankofa-commons/civic237`)

> **An open civic project by Sankofa Commons** / **Un projet civique ouvert par Sankofa Commons**
> Domain: `civic237.org`

Civic237 is a bilingual (`FR | EN`), low-bandwidth civic information explorer for **Cameroon's February 7, 2027 legislative and municipal elections**. It is built for fast, reliable access on 2G/3G networks and modest mobile devices via a Next.js static export (`output: "export"`).

## Scope & Editorial Neutrality

- **Covered elections**: Legislative elections (180-seat National Assembly) and Municipal elections (local council seats).
- **Senate excluded**: The Senate is explicitly excluded from this release.
- **Neutrality**: All regions, departments, constituencies, municipalities, political parties, and candidate lists are sorted alphabetically (`fr` / `en`) with no editorial ranking or endorsement.
- **Transparency**: Every dataset displays its source, update date, and coverage/verification status dynamically from `data/*.json`.

## Screens

1. **Boundaries Explorer (`/`)**: Toggle between Legislative constituencies and Municipal councils, filter by region and department, and inspect seat allocations.
2. **Candidate Lists (`/lists`)**: Structured for Cameroon's 2027 legislative and municipal lists, ready for ingestion once official lists are published starting **December 9, 2026**.
3. **National Assembly (`/assembly`)**: Visualizes the 180-seat National Assembly composition (2020 cycle baseline + pre-election guardrails for 2027 results).
4. **Data Status & Offline Mode (`/status`)**: Displays live metadata, sources, update timestamps, dataset coverage, and offline/low-bandwidth readiness.

## Tech Stack & Constraints

- **Framework**: Next.js (App Router, `output: "export"`) + TypeScript + Tailwind CSS
- **Validation**: Zod schema + relational integrity checks in `scripts/validate-data.ts`
- **Low-bandwidth design**: Zero heavy charting libraries, zero external icon packages, zero large media assets, minimal client-side JavaScript.
- **Hosting**: Static export (`out/`) configured for Netlify (`netlify.toml`) with CI checks in `.github/workflows/validate-and-build.yml`.

## Local Development

```bash
npm install
npm run validate   # Validates all JSON datasets in data/
npm run typecheck  # Runs TypeScript strict check
npm run dev        # Starts local dev server
npm run build      # Generates static export in out/
```

## Data Files

- `data/meta.json` — Project metadata, neutrality & scope notices, and dataset status index
- `data/geography.json` — Regions, departments, legislative constituencies, and municipalities
- `data/parties.json` — Political parties and bilingual acronyms/names
- `data/lists-2027.json` — 2027 legislative & municipal candidate lists (ready for Dec. 9, 2026 release)
- `data/assembly.json` — 180-seat National Assembly composition and 2027 pre-election status

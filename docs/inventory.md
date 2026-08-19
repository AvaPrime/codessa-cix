# Discovery inventory

Taken before documentation and Git initialization.

## Git

- Not a Git repository.
- No remotes.
- No README, LICENSE, or `.gitignore`.

## Intended GitHub remote

Not configured locally.

Searched the authenticated account `AvaPrime` (80 repos).

- No `cix` or `codessa-cix` repository existed.
- `AvaPrime/mcgl` exists and is a stub README. It is MCGL, not CIX.
- `AvaPrime/codessa` is a large pre-existing tree. CIX was not dumped into it.
- Sibling naming is `codessa-*`.
- Live surface hostname is `codessa-cix.grok.me`.

Derived identity, recorded as such: **`AvaPrime/codessa-cix`**.

The empty public repository was created. It did not overwrite remote history.

## Classification

| Kind | Paths | Action |
| --- | --- | --- |
| CIX kernel | `src/lib/cix/**` | Preserve |
| CIX UI | `src/routes/{index,contracts,capabilities,slice,ledger,login}.tsx` | Preserve |
| Persistence | `migrations/0002_cix.sql`, `migrations/0003_loop.sql`, `src/lib/cix/server.ts` | Preserve |
| Auth / db scaffold | `src/lib/auth/**`, `src/lib/db.ts`, `migrations/0001_auth.sql` | Preserve; required by the running slice |
| App host | `src/router.tsx`, `src/routes/__root.tsx`, `vite.config.ts`, `package.json` | Preserve |
| Sandbox contract | `AGENTS.md`, `.grok/` | Leave on disk; **do not commit** |
| Generated / local | `node_modules/`, `.tanstack/`, `.vercel/`, `screenshots/*.png` | Ignore |
| Secrets | none present (no `.env`) | — |

## Ambiguities recorded

1. Remote identity was derived, not pre-configured.
2. License is not designated. `LICENSE` states all rights reserved until the owner chooses.
3. Several TypeScript fields are implementation extras. See [contracts/extensions.md](contracts/extensions.md).
4. Whether a persisted grant may be presented by a later exchange is not specified. The slice spends the grant in-process.
5. Visibility was set public because the live contract surface is already public.

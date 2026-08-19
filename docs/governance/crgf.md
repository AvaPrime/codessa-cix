# CRGF

CRGF reads an inbound substrate event against the spent grant and the
contracts. It recommends. It never commits.

Recommendations on this slice:

| Value | Meaning |
| --- | --- |
| `commit_knowledge` | The echo matches the granted projection. Record that a correction is outstanding. Do not merge source. |
| `seal_only` | Nothing justifies a canonical transition. Seal the ledger. |
| `reject` | The inbound event does not match the grant. |

GitHub may confirm a projection. GitHub may not govern Codessa.

Implementation: `src/lib/cix/crgf.ts`.

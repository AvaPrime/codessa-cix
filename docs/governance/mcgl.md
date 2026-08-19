# MCGL

MCGL is the sole commit authority.

It validates proposals, mints grants, authorizes writes, and commits
canonical state. It does not call a model to decide truth.

## Rules implemented on this slice

| Rule | When |
| --- | --- |
| `MCGL.UNKNOWN_CAPABILITY` | Capability not in the registry |
| `MCGL.WRITE_IS_NOT_A_PROPOSAL` | A write was sent to `decideProposal` |
| `MCGL.EVIDENCE_REQUIRED` | No evidence |
| `MCGL.PROVENANCE_BROKEN` | Envelope hash mismatch |
| `MCGL.TRUST_FLOOR` | Evidence below policy |
| `MCGL.PROPOSAL_REQUIRED` | Nothing proposed |
| `MCGL.AUTHORITY_USURPATION` | `authority_claim` is not `none` |
| `MCGL.ARTIFACT_REQUIRED` | Review without a GitHub snapshot |
| `MCGL.CORRECTION_MUST_RESTORE_BOUNDARY` | Review ignores `persistCanonical` |
| `MCGL.ADMIT_PROPOSAL` | Lawful review |
| `MCGL.WRITE_REQUIRES_ADMITTED_DECISION` | Write with no grant |
| `MCGL.GRANT_CONSUMED` | Grant already spent |
| `MCGL.GRANT_EXPIRED` | Grant past `expires_at` |
| `MCGL.GRANT_WRONG_PARTICIPANT` | Presenter is not the bound participant |
| `MCGL.GRANT_WRONG_ARTIFACT` | Artifact is not the bound artifact |
| `MCGL.GRANT_SCOPE_EXCEEDED` | Capability not in `allows` |
| `MCGL.AUTHORIZE_WRITE` | Grant presented and in scope |
| `MCGL.COMMIT_KNOWLEDGE` | Inbound matches granted projection; CRGF recommends knowledge |

An admit is not a write. A grant is not a commit. `exchange.sealed` is
not `state.committed`.

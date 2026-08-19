# Decision

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/decision.json`](../../contracts/decision.json)

Schema: [`schemas/decision.schema.json`](../../schemas/decision.schema.json)

## Purpose

Admit, reject, or defer. Issued only by MCGL. An admit is not a write and not a commit.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `authority` | Always mcgl |
| `verdict` | admit | reject | defer |
| `rule` | The frozen rule that fired |
| `reason` | Human-readable application of the rule |

## Invariant

If authority is not mcgl, the object is not a decision.

## Authority

MCGL only.

## Allowed transitions

- MCGL admits, rejects, or defers a proposal.
- An admit may mint a grant.

## Forbidden transitions

- CIX, ECL, CRGF, a model, or an adapter minting a decision.
- Treating an admit as a write or as state.committed.

## Implementation status

Present in `src/lib/cix/mcgl.ts`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

# Reflection

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/reflection.json`](../../contracts/reflection.json)

Schema: [`schemas/reflection.schema.json`](../../schemas/reflection.schema.json)

## Purpose

CRGF reads an inbound substrate event against the grant and the contracts. It recommends. It never commits.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `inbound_kind` | What the substrate claims happened |
| `observation` | What the echo actually is |
| `does_not` | The authority CRGF refuses to grant the substrate |
| `recommends` | commit_knowledge | seal_only | reject |

## Invariant

GitHub may confirm a projection. GitHub may not govern Codessa.

## Authority

CRGF recommends. MCGL decides.

## Allowed transitions

- Recommend commit_knowledge, seal_only, or reject.
- Name what the inbound event must not become.

## Forbidden transitions

- CRGF committing canonical state.
- CRGF minting a grant or a decision.
- Treating an inbound substrate event as authority.

## Implementation status

Present in `src/lib/cix/crgf.ts`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

# Canonical state

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/canonical.json`](../../contracts/canonical.json)

Schema: [`schemas/canonical.schema.json`](../../schemas/canonical.schema.json)

## Purpose

Only MCGL commits. On this slice the only lawful commit is knowledge: an admitted correction is outstanding. Source does not move.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `kind` | knowledge — never source.mutation on this slice |
| `statement` | The fact now in the kernel |
| `grant_id` | The spent grant that authorized the projection |
| `hash` | Digest of the statement |

## Invariant

state.committed is the only verb that changes canonical state. exchange.sealed is not that verb.

## Authority

MCGL only.

## Allowed transitions

- MCGL commits a knowledge fact after CRGF recommends commit_knowledge and the inbound event matches the granted projection.

## Forbidden transitions

- Any other layer committing canonical state.
- A source mutation on this slice.
- An inbound GitHub event writing Codessa.

## Implementation status

Present in `src/lib/cix/mcgl.ts decideCanonical`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

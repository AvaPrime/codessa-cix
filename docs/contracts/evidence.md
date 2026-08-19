# Evidence

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/evidence.json`](../../contracts/evidence.json)

Schema: [`schemas/evidence.schema.json`](../../schemas/evidence.schema.json)

## Purpose

A hashed, sourced envelope. Provenance is not optional. Trust is classified, never assumed.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `source` | adapter | model | kernel | human, plus name |
| `hash` | Canonical digest of the payload |
| `trust` | claimed < observed < attested |
| `artifact_ref` | What this evidence is about |
| `payload` | The recorded observation, not the decision |

## Invariant

Unattested evidence cannot cross the ECL gate.

## Authority

ECL attests provenance and classifies trust. ECL does not decide transitions.

## Allowed transitions

- An adapter or model produces a hashed envelope.
- ECL attests the envelope if the hash is intact.

## Forbidden transitions

- Unattested evidence entering MCGL.
- Treating evidence as a decision.

## Implementation status

Present in `src/lib/cix/ecl.ts`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

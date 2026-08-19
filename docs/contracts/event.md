# Event

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/event.json`](../../contracts/event.json)

Schema: [`schemas/event.schema.json`](../../schemas/event.schema.json)

## Purpose

Append-only, content-addressed, causally chained. The ledger is the memory of the exchange.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `seq` | Monotonic per exchange |
| `kind` | Closed vocabulary of exchange verbs |
| `prev_hash` | Hash of the prior event, or null at genesis |
| `hash` | Digest of seq + kind + prev + payload |

## Invariant

Events are never updated. Correction is a new event. Sealed ≠ committed.

## Authority

The ledger records. It does not decide.

## Allowed transitions

- Append an event with seq + 1 and prev_hash of the prior event.
- Correct by appending a new event.

## Forbidden transitions

- Updating or deleting an event.
- Treating exchange.sealed as state.committed.

## Implementation status

Present in `src/lib/cix/orchestrate.ts emit; migrations/0002_cix.sql`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

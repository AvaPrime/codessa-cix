# Proposal

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/proposal.json`](../../contracts/proposal.json)

Schema: [`schemas/proposal.schema.json`](../../schemas/proposal.schema.json)

## Purpose

A claimed transition produced by a model, adapter, or human. It is not a commit.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `producer` | Who wrote it — never the authority |
| `claimed_transition` | What the producer wants the world to become |
| `evidence_ids` | What the claim stands on |
| `authority_claim` | Must be none for models |

## Invariant

A proposal that claims authority is rejected before it is read.

## Authority

None. A proposal is a claim. Only MCGL may decide.

## Allowed transitions

- A model emits a proposal with authority_claim: none.
- A human or adapter may also produce a proposal.

## Forbidden transitions

- A proposal that claims authority.
- Treating a proposal as a commit, write, or decision.

## Implementation status

Present in `src/lib/cix/adapters/model.ts`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

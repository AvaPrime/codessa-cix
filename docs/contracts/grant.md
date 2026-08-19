# Grant

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/grant.json`](../../contracts/grant.json)

Schema: [`schemas/grant.schema.json`](../../schemas/grant.schema.json)

## Purpose

A bounded authorization minted by MCGL after an admit. A later write presents the grant. CIX does not remember that it meant to write.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `decision_id` | The admit that minted this token |
| `allows` | Exact capabilities in scope. Nothing else. |
| `artifact_ref` | The only artifact this grant may touch |
| `participant_id` | The only identity that may present it |
| `consumed` | Single use. Spent after one authorized write. |
| `expires_at` | Time-bound. Dead grants authorize nothing. |

## Invariant

An admitted review is not a merge. repository.commit is never in a review grant.

## Authority

MCGL mints. The presenter is the bound participant. CIX only carries the token.

## Allowed transitions

- Present a live grant to authorize a write in allows[].
- Consume the grant after one authorized write.

## Forbidden transitions

- CIX recalling an admit as if it were a write.
- Using a consumed, expired, mis-bound, or out-of-scope grant.
- A review grant authorizing repository.commit.

## Implementation status

Present in `src/lib/cix/mcgl.ts issueGrant, authorizeWrite, consumeGrant`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

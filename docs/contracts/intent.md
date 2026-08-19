# Intent

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/intent.json`](../../contracts/intent.json)

Schema: [`schemas/intent.schema.json`](../../schemas/intent.schema.json)

## Purpose

An authorized participant requested capability X against artifact Y under contract Z.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `participant` | Verified identity, not a model name |
| `capability` | Registry id, not a vendor |
| `artifact` | Substrate + ref, optional |
| `contract` | Which frozen contract governs the request |
| `evidence_policy` | Minimum trust class the kernel will accept |
| `access` | mcp | api | sdk | ui — the edge, not the authority |

## Invariant

CIX does not know this as ChatGPT asking Grok. It knows a capability request.

## Authority

The participant is the requester of record. The access surface is plumbing.

## Allowed transitions

- A verified human, agent, or system submits an intent.
- The same intent shape arrives via MCP, API, SDK, or UI.

## Forbidden transitions

- Recording a model as the requester of record.
- Treating the access surface as authority.

## Implementation status

Present in `src/lib/cix/types.ts Intent; src/lib/cix/orchestrate.ts buildIntent`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

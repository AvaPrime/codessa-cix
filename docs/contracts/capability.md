# Capability

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/capability.json`](../../contracts/capability.json)

Schema: [`schemas/capability.schema.json`](../../schemas/capability.schema.json)

## Purpose

A named operation a participant may request. Providers are not the primitive. Capabilities are.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `id` | Stable name, e.g. architectural_review |
| `kind` | reason | artifact | knowledge | event | compose |
| `resolves_to` | Adapters that may fulfill it |
| `writes` | Whether fulfillment mutates a substrate |
| `requires_decision` | Write capabilities need a prior MCGL admit |

## Invariant

request_capability(capability, artifact, constraints, evidence_policy) — never ask_grok().

## Authority

CIX resolves a capability against the registry. MCGL decides whether a write capability may execute. No provider owns a capability.

## Allowed transitions

- A participant requests a registered capability against an optional artifact.
- CIX routes fulfillment to one or more adapters listed in resolves_to.
- A read capability may execute without a grant.

## Forbidden transitions

- ask_grok() or any vendor-specific primitive as the canonical abstraction.
- A write capability executing without a presented grant minted from an MCGL admit.
- Treating a provider name as a capability.

## Implementation status

Present in `src/lib/cix/capabilities.ts`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

# Artifact

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/artifact.json`](../../contracts/artifact.json)

Schema: [`schemas/artifact.schema.json`](../../schemas/artifact.schema.json)

## Purpose

Versioned, hashed, never silently mutated. AIs produce proposals against artifacts. They do not own them.

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
| `ref` | Stable locator on a substrate |
| `hash` | Content digest at this version |
| `status` | proposal | committed | rejected |

## Invariant

A projection is not canonical state.

## Authority

The substrate holds the bytes. MCGL holds whether anything is canonical.

## Allowed transitions

- Read an artifact under an authorized capability.
- Project an admitted proposal as a substrate object (e.g. a GitHub issue) after a grant.

## Forbidden transitions

- Silent mutation by a model.
- Treating a GitHub issue, Notion page, or Lovable app as canonical Codessa state.

## Implementation status

Present in `src/lib/cix/adapters/github.ts`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.

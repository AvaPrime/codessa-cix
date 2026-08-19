#!/usr/bin/env python3
"""Generate contract JSON, JSON Schema, and per-contract docs from the frozen snapshot.

The snapshot below is a verbatim extract of src/lib/cix/contracts.ts.
Do not add fields here. Implementation extras belong in docs/contracts/extensions.md.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

CONTRACTS = [
    {
        "id": "capability",
        "title": "Capability",
        "status": "frozen",
        "statement": "A named operation a participant may request. Providers are not the primitive. Capabilities are.",
        "fields": [
            {"name": "id", "meaning": "Stable name, e.g. architectural_review"},
            {"name": "kind", "meaning": "reason | artifact | knowledge | event | compose"},
            {"name": "resolves_to", "meaning": "Adapters that may fulfill it"},
            {"name": "writes", "meaning": "Whether fulfillment mutates a substrate"},
            {"name": "requires_decision", "meaning": "Write capabilities need a prior MCGL admit"},
        ],
        "invariant": "request_capability(capability, artifact, constraints, evidence_policy) — never ask_grok().",
        "authority": "CIX resolves a capability against the registry. MCGL decides whether a write capability may execute. No provider owns a capability.",
        "allowed": [
            "A participant requests a registered capability against an optional artifact.",
            "CIX routes fulfillment to one or more adapters listed in resolves_to.",
            "A read capability may execute without a grant.",
        ],
        "forbidden": [
            "ask_grok() or any vendor-specific primitive as the canonical abstraction.",
            "A write capability executing without a presented grant minted from an MCGL admit.",
            "Treating a provider name as a capability.",
        ],
        "impl": "src/lib/cix/capabilities.ts",
    },
    {
        "id": "intent",
        "title": "Intent",
        "status": "frozen",
        "statement": "An authorized participant requested capability X against artifact Y under contract Z.",
        "fields": [
            {"name": "participant", "meaning": "Verified identity, not a model name"},
            {"name": "capability", "meaning": "Registry id, not a vendor"},
            {"name": "artifact", "meaning": "Substrate + ref, optional"},
            {"name": "contract", "meaning": "Which frozen contract governs the request"},
            {"name": "evidence_policy", "meaning": "Minimum trust class the kernel will accept"},
            {"name": "access", "meaning": "mcp | api | sdk | ui — the edge, not the authority"},
        ],
        "invariant": "CIX does not know this as ChatGPT asking Grok. It knows a capability request.",
        "authority": "The participant is the requester of record. The access surface is plumbing.",
        "allowed": [
            "A verified human, agent, or system submits an intent.",
            "The same intent shape arrives via MCP, API, SDK, or UI.",
        ],
        "forbidden": [
            "Recording a model as the requester of record.",
            "Treating the access surface as authority.",
        ],
        "impl": "src/lib/cix/types.ts Intent; src/lib/cix/orchestrate.ts buildIntent",
    },
    {
        "id": "evidence",
        "title": "Evidence",
        "status": "frozen",
        "statement": "A hashed, sourced envelope. Provenance is not optional. Trust is classified, never assumed.",
        "fields": [
            {"name": "source", "meaning": "adapter | model | kernel | human, plus name"},
            {"name": "hash", "meaning": "Canonical digest of the payload"},
            {"name": "trust", "meaning": "claimed < observed < attested"},
            {"name": "artifact_ref", "meaning": "What this evidence is about"},
            {"name": "payload", "meaning": "The recorded observation, not the decision"},
        ],
        "invariant": "Unattested evidence cannot cross the ECL gate.",
        "authority": "ECL attests provenance and classifies trust. ECL does not decide transitions.",
        "allowed": [
            "An adapter or model produces a hashed envelope.",
            "ECL attests the envelope if the hash is intact.",
        ],
        "forbidden": [
            "Unattested evidence entering MCGL.",
            "Treating evidence as a decision.",
        ],
        "impl": "src/lib/cix/ecl.ts",
    },
    {
        "id": "proposal",
        "title": "Proposal",
        "status": "frozen",
        "statement": "A claimed transition produced by a model, adapter, or human. It is not a commit.",
        "fields": [
            {"name": "producer", "meaning": "Who wrote it — never the authority"},
            {"name": "claimed_transition", "meaning": "What the producer wants the world to become"},
            {"name": "evidence_ids", "meaning": "What the claim stands on"},
            {"name": "authority_claim", "meaning": "Must be none for models"},
        ],
        "invariant": "A proposal that claims authority is rejected before it is read.",
        "authority": "None. A proposal is a claim. Only MCGL may decide.",
        "allowed": [
            "A model emits a proposal with authority_claim: none.",
            "A human or adapter may also produce a proposal.",
        ],
        "forbidden": [
            "A proposal that claims authority.",
            "Treating a proposal as a commit, write, or decision.",
        ],
        "impl": "src/lib/cix/adapters/model.ts",
    },
    {
        "id": "decision",
        "title": "Decision",
        "status": "frozen",
        "statement": "Admit, reject, or defer. Issued only by MCGL. An admit is not a write and not a commit.",
        "fields": [
            {"name": "authority", "meaning": "Always mcgl"},
            {"name": "verdict", "meaning": "admit | reject | defer"},
            {"name": "rule", "meaning": "The frozen rule that fired"},
            {"name": "reason", "meaning": "Human-readable application of the rule"},
        ],
        "invariant": "If authority is not mcgl, the object is not a decision.",
        "authority": "MCGL only.",
        "allowed": [
            "MCGL admits, rejects, or defers a proposal.",
            "An admit may mint a grant.",
        ],
        "forbidden": [
            "CIX, ECL, CRGF, a model, or an adapter minting a decision.",
            "Treating an admit as a write or as state.committed.",
        ],
        "impl": "src/lib/cix/mcgl.ts",
    },
    {
        "id": "grant",
        "title": "Grant",
        "status": "frozen",
        "statement": "A bounded authorization minted by MCGL after an admit. A later write presents the grant. CIX does not remember that it meant to write.",
        "fields": [
            {"name": "decision_id", "meaning": "The admit that minted this token"},
            {"name": "allows", "meaning": "Exact capabilities in scope. Nothing else."},
            {"name": "artifact_ref", "meaning": "The only artifact this grant may touch"},
            {"name": "participant_id", "meaning": "The only identity that may present it"},
            {"name": "consumed", "meaning": "Single use. Spent after one authorized write."},
            {"name": "expires_at", "meaning": "Time-bound. Dead grants authorize nothing."},
        ],
        "invariant": "An admitted review is not a merge. repository.commit is never in a review grant.",
        "authority": "MCGL mints. The presenter is the bound participant. CIX only carries the token.",
        "allowed": [
            "Present a live grant to authorize a write in allows[].",
            "Consume the grant after one authorized write.",
        ],
        "forbidden": [
            "CIX recalling an admit as if it were a write.",
            "Using a consumed, expired, mis-bound, or out-of-scope grant.",
            "A review grant authorizing repository.commit.",
        ],
        "impl": "src/lib/cix/mcgl.ts issueGrant, authorizeWrite, consumeGrant",
    },
    {
        "id": "artifact",
        "title": "Artifact",
        "status": "frozen",
        "statement": "Versioned, hashed, never silently mutated. AIs produce proposals against artifacts. They do not own them.",
        "fields": [
            {"name": "ref", "meaning": "Stable locator on a substrate"},
            {"name": "hash", "meaning": "Content digest at this version"},
            {"name": "status", "meaning": "proposal | committed | rejected"},
        ],
        "invariant": "A projection is not canonical state.",
        "authority": "The substrate holds the bytes. MCGL holds whether anything is canonical.",
        "allowed": [
            "Read an artifact under an authorized capability.",
            "Project an admitted proposal as a substrate object (e.g. a GitHub issue) after a grant.",
        ],
        "forbidden": [
            "Silent mutation by a model.",
            "Treating a GitHub issue, Notion page, or Lovable app as canonical Codessa state.",
        ],
        "impl": "src/lib/cix/adapters/github.ts",
    },
    {
        "id": "event",
        "title": "Event",
        "status": "frozen",
        "statement": "Append-only, content-addressed, causally chained. The ledger is the memory of the exchange.",
        "fields": [
            {"name": "seq", "meaning": "Monotonic per exchange"},
            {"name": "kind", "meaning": "Closed vocabulary of exchange verbs"},
            {"name": "prev_hash", "meaning": "Hash of the prior event, or null at genesis"},
            {"name": "hash", "meaning": "Digest of seq + kind + prev + payload"},
        ],
        "invariant": "Events are never updated. Correction is a new event. Sealed ≠ committed.",
        "authority": "The ledger records. It does not decide.",
        "allowed": [
            "Append an event with seq + 1 and prev_hash of the prior event.",
            "Correct by appending a new event.",
        ],
        "forbidden": [
            "Updating or deleting an event.",
            "Treating exchange.sealed as state.committed.",
        ],
        "impl": "src/lib/cix/orchestrate.ts emit; migrations/0002_cix.sql",
    },
    {
        "id": "reflection",
        "title": "Reflection",
        "status": "frozen",
        "statement": "CRGF reads an inbound substrate event against the grant and the contracts. It recommends. It never commits.",
        "fields": [
            {"name": "inbound_kind", "meaning": "What the substrate claims happened"},
            {"name": "observation", "meaning": "What the echo actually is"},
            {"name": "does_not", "meaning": "The authority CRGF refuses to grant the substrate"},
            {"name": "recommends", "meaning": "commit_knowledge | seal_only | reject"},
        ],
        "invariant": "GitHub may confirm a projection. GitHub may not govern Codessa.",
        "authority": "CRGF recommends. MCGL decides.",
        "allowed": [
            "Recommend commit_knowledge, seal_only, or reject.",
            "Name what the inbound event must not become.",
        ],
        "forbidden": [
            "CRGF committing canonical state.",
            "CRGF minting a grant or a decision.",
            "Treating an inbound substrate event as authority.",
        ],
        "impl": "src/lib/cix/crgf.ts",
    },
    {
        "id": "canonical",
        "title": "Canonical state",
        "status": "frozen",
        "statement": "Only MCGL commits. On this slice the only lawful commit is knowledge: an admitted correction is outstanding. Source does not move.",
        "fields": [
            {"name": "kind", "meaning": "knowledge — never source.mutation on this slice"},
            {"name": "statement", "meaning": "The fact now in the kernel"},
            {"name": "grant_id", "meaning": "The spent grant that authorized the projection"},
            {"name": "hash", "meaning": "Digest of the statement"},
        ],
        "invariant": "state.committed is the only verb that changes canonical state. exchange.sealed is not that verb.",
        "authority": "MCGL only.",
        "allowed": [
            "MCGL commits a knowledge fact after CRGF recommends commit_knowledge and the inbound event matches the granted projection.",
        ],
        "forbidden": [
            "Any other layer committing canonical state.",
            "A source mutation on this slice.",
            "An inbound GitHub event writing Codessa.",
        ],
        "impl": "src/lib/cix/mcgl.ts decideCanonical",
    },
]


def schema_for(c: dict) -> dict:
    props = {}
    required = []
    for f in c["fields"]:
        props[f["name"]] = {"description": f["meaning"]}
        required.append(f["name"])
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "$id": f"https://github.com/AvaPrime/codessa-cix/schemas/{c['id']}.schema.json",
        "title": c["title"],
        "description": c["statement"],
        "type": "object",
        "additionalProperties": True,
        "required": required,
        "properties": props,
        "x-cix": {
            "status": "frozen",
            "invariant": c["invariant"],
        },
    }


def md_for(c: dict) -> str:
    fields = "\n".join(f"| `{f['name']}` | {f['meaning']} |" for f in c["fields"])
    allowed = "\n".join(f"- {x}" for x in c["allowed"])
    forbidden = "\n".join(f"- {x}" for x in c["forbidden"])
    return f"""# {c['title']}

Status: **frozen**

Live surface: <https://codessa-cix.grok.me/contracts>

Machine copy: [`contracts/{c['id']}.json`](../../contracts/{c['id']}.json)

Schema: [`schemas/{c['id']}.schema.json`](../../schemas/{c['id']}.schema.json)

## Purpose

{c['statement']}

## Fields

These are the frozen fields. Implementation extras are listed in [extensions.md](extensions.md), not here.

| Field | Meaning |
| --- | --- |
{fields}

## Invariant

{c['invariant']}

## Authority

{c['authority']}

## Allowed transitions

{allowed}

## Forbidden transitions

{forbidden}

## Implementation status

Present in `{c['impl']}`.

## Example

See [`examples/`](../../examples/) for the lawful review intent and the unlawful commit intent. Those examples instantiate this contract; they do not extend it.
"""


def main() -> None:
    (ROOT / "contracts").mkdir(exist_ok=True)
    (ROOT / "schemas").mkdir(exist_ok=True)
    (ROOT / "docs" / "contracts").mkdir(parents=True, exist_ok=True)

    snapshot = []
    for c in CONTRACTS:
        frozen = {
            "id": c["id"],
            "title": c["title"],
            "status": c["status"],
            "statement": c["statement"],
            "fields": c["fields"],
            "invariant": c["invariant"],
        }
        snapshot.append(frozen)
        (ROOT / "contracts" / f"{c['id']}.json").write_text(
            json.dumps(frozen, indent=2) + "\n", encoding="utf-8"
        )
        (ROOT / "schemas" / f"{c['id']}.schema.json").write_text(
            json.dumps(schema_for(c), indent=2) + "\n", encoding="utf-8"
        )
        (ROOT / "docs" / "contracts" / f"{c['id']}.md").write_text(
            md_for(c), encoding="utf-8"
        )

    (ROOT / "contracts" / "index.json").write_text(
        json.dumps({"status": "frozen", "contracts": snapshot}, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"wrote {len(CONTRACTS)} contracts")


if __name__ == "__main__":
    main()

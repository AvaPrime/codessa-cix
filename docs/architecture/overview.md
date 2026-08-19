# Architecture

CIX is the interoperability layer around Codessa.

Heterogeneous participants, models, tools, applications and substrates
exchange capabilities, intents, evidence, proposals, decisions, grants,
artifacts and events.

CIX does not decide truth. CIX does not commit canonical state.

## The primitive

```
request_capability(capability, artifact, constraints, evidence_policy)
```

Never:

```
ask_grok()
```

Providers are adapters. Capabilities are the primitives.

## Layers

| Layer | Mandate |
| --- | --- |
| Access edge | MCP, API, SDK, UI. Replaceable plumbing. |
| CIX | Boundary fabric. Routes. Assembles evidence. Never decides. |
| Adapters | GitHub, models, future substrates. Speak capabilities. |
| ECL | Provenance and trust. Attests envelopes. Never commits. |
| MCGL | Sole commit authority. Admit / reject / defer. Mints grants. Commits. |
| CRGF | Reads inbound events. Recommends. Never commits. |
| Ledger | Append-only events. Memory of the exchange. Not authority. |
| Projection | GitHub issue, Notion page, memory. Not canonical state. |

## Replaceable vs frozen

Replaceable: the edge, providers, models, MCP, Bifrost.

Not replaceable: the contracts, event semantics, governance rules, and
MCGL canonical state.

## Forbidden path

```
AI → tool → canonical state
```

That path is forbidden.

The lawful path is in [lawful-pipe.md](lawful-pipe.md).
Authority is in [authority.md](authority.md).
Adapters are in [adapters.md](adapters.md).

# Authority boundary

Source of record: `src/lib/cix/authority.ts`.

| Actor | May | Must not |
| --- | --- | --- |
| CIX | Receive intents, resolve capabilities, route adapters, assemble evidence, project after a grant | Decide truth, commit, remember an admit as a write |
| ECL | Hash and attest, classify trust | Commit, select a model, rewrite contracts |
| MCGL | Validate, mint grants, authorize writes, commit | Call a model to decide, accept a write without a grant, treat sealed as committed |
| CRGF | Observe inbound events, recommend | Commit, mint grants, treat a substrate as governor |
| Bifrost | Execute model calls | Decide truth, persist canonical state |
| Model | Emit a proposal with `authority_claim: none` | Mutate artifacts, become requester of record |
| Adapter | Read, write after a grant, emit events | Become authority, accept silent mutation |
| Participant | Submit an intent | Impersonate MCGL, transfer authority to a model |

Frozen law:

- The edge is replaceable.
- Providers are replaceable.
- Models are replaceable.
- MCP is replaceable.
- Bifrost is replaceable.
- The contracts, event semantics, governance rules, and MCGL canonical state are not.

# CIX — Codessa Interoperability Exchange

Heterogeneous systems exchange intents. Authority stays in the kernel.

Live contracts: <https://codessa-cix.grok.me/contracts>

This repository is the version-controlled record of the **frozen CIX
contracts**, the authority boundary, and the one vertical slice that
proves them.

It is not a complete CIX runtime. It is not an integration hub.

## The problem

Models, tools, GitHub, Notion, MCP clients and future substrates need
to exchange work without anyone becoming Codessa.

The forbidden path:

```
AI → tool → canonical state
```

The primitive is not “ChatGPT asking Grok.”

An authorized participant requested capability `X` against artifact `Y`
under contract `Z`.

```
request_capability(capability, artifact, constraints, evidence_policy)
```

Never `ask_grok()`.

## Authority

| Layer | Mandate |
| --- | --- |
| **CIX** | Boundary fabric. Routes. Assembles evidence. Never decides truth. |
| **ECL** | Provenance and trust. Attests envelopes. Never commits. |
| **MCGL** | Sole commit authority. Admit / reject / defer. Mints grants. Commits. |
| **CRGF** | Reflects inbound events. Recommends. Never commits. |
| **Bifrost / models** | Inference only. `authority_claim` must be `none`. |
| **GitHub / Notion / Lovable** | Capability providers. Write only after a grant. Never govern. |

The edge, providers, models, MCP, and Bifrost are replaceable.

The contracts, event semantics, governance rules, and MCGL canonical
state are not.

## Frozen contracts

1. [Capability](docs/contracts/capability.md)
2. [Intent](docs/contracts/intent.md)
3. [Evidence](docs/contracts/evidence.md)
4. [Proposal](docs/contracts/proposal.md)
5. [Decision](docs/contracts/decision.md)
6. [Grant](docs/contracts/grant.md)
7. [Artifact](docs/contracts/artifact.md)
8. [Event](docs/contracts/event.md)
9. [Reflection](docs/contracts/reflection.md)
10. [Canonical state](docs/contracts/canonical.md)

Machine copies: [`contracts/`](contracts/).
Schemas: [`schemas/`](schemas/).

An admit is not a write. A grant is bounded, single-use, and scoped.
A review grant cannot authorize `repository.commit`.
`state.committed` changes canonical state. `exchange.sealed` does not.

## The slice that proves it

```
Intent → CIX → GitHub.read → Grok → evidence → ECL
      → MCGL admit → Grant → authorized write
      → GitHub artifact (proposal)
      → inbound event → CRGF → MCGL knowledge commit → seal
```

Two executable intents:

- **Lawful** — `architectural_review` on `codessa/kernel@7f3a1c2e`.
  Finds `persistCanonical` in the OpenAI adapter. MCGL admits. A grant
  authorizes `repository.issue.create` only. The issue is a proposal.
  Knowledge is committed. Source does not move.
- **Unlawful** — `repository.commit` with no grant. MCGL rejects with
  `WRITE_REQUIRES_ADMITTED_DECISION`. The substrate does not move.

## What is implemented / not

See [docs/status.md](docs/status.md).

Implemented: the contracts, the closed slice, the ledger, the UI.

Not implemented: live GitHub/Notion/Lovable APIs, a real MCP server,
Bifrost, extra model adapters as running code.

## Repository layout

Existing implementation paths were preserved.

```
contracts/          frozen machine copies
schemas/            JSON Schema for frozen fields
docs/               architecture, contracts, governance, protocols
examples/           lawful and unlawful intents
src/lib/cix/        kernel: contracts, ECL, MCGL, CRGF, adapters
src/routes/         Exchange, Contracts, Capabilities, Slice, Ledger
migrations/         append-only ledger tables
tests/              contract and kernel validation
```

## Development

```
npm install
npm run typecheck
npm test
```

Optional environment variables are named in [`.env.example`](.env.example).
Do not put real secrets in the tree.

`XAI_API_KEY` enables Grok as the proposal producer. Without it the
slice uses a local reasoner. Either way, `authority_claim` is `none`.

## License

License terms are not designated. See [LICENSE](LICENSE).

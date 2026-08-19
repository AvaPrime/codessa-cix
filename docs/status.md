# Implementation status

## Frozen

The ten contracts. Event semantics. Governance rules. MCGL as sole
commit authority. The lawful pipe. The grant model. Sealed ≠ committed.

## Implemented (vertical slice)

- Intent construction for two presets
- Capability registry
- GitHub **fixture** snapshot of `codessa/kernel@7f3a1c2e`
- Model proposal (Grok if keyed, else local reasoner)
- ECL attestation and hash check
- MCGL proposal, grant, write, and canonical decisions
- In-process GitHub issue projection (`codessa/kernel#41`)
- Simulated inbound `github.issue.opened`
- CRGF reflection
- Hash-chained ledger persisted per participant
- UI: Exchange, Contracts, Capabilities, Slice, Ledger

## Experimental

- The local reasoner fallback when `XAI_API_KEY` is unset
- Grant TTL of one hour (implementation choice, not a frozen duration)
- Review grant `allows: ["repository.issue.create"]` (the forbid of
  `repository.commit` is frozen; the exact allow list is implementation)

## Not implemented

- Real GitHub API
- Notion adapter
- Lovable adapter
- Live MCP server
- Bifrost control plane
- Additional model adapters as running code
- Durable grant store used across exchanges (grants are written to the
  ledger after the slice; they are not looked up by a later intent)
- A second hop that presents a previously persisted grant

## Do not claim

This repository is not a complete CIX runtime. It is the canonical
contracts plus one closed slice that proves them.

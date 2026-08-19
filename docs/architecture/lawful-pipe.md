# Lawful pipe

```
Participant
    ↓
Access Edge          (mcp | api | sdk | ui)
    ↓
CIX                  identity, registry, routing
    ↓
Capability Resolution
    ↓
Provider / Tool / Substrate Adapter
    ↓
Evidence / Proposal
    ↓
ECL                  attest provenance
    ↓
MCGL Decision        admit | reject | defer
    ↓
Grant                bounded, single-use
    ↓
Authorized Execution present the grant
    ↓
External Artifact / Event
    ↓
CRGF Reflection      recommend
    ↓
MCGL Canonical Commit
```

`state.committed` is the only verb that changes canonical state.

`exchange.sealed` means the ledger is intact. It is not a commit.

## What this slice actually does

Lawful:

`architectural_review` on `codessa/kernel@7f3a1c2e`
→ GitHub snapshot
→ model proposal (`authority_claim: none`)
→ ECL
→ MCGL admit
→ grant (`repository.issue.create` only)
→ granted write
→ GitHub issue `#41` as a **proposal**
→ inbound `github.issue.opened`
→ ECL
→ CRGF `commit_knowledge`
→ MCGL commits **knowledge**
→ exchange sealed
→ source unchanged

Unlawful:

`repository.commit` with no grant
→ `MCGL.WRITE_REQUIRES_ADMITTED_DECISION`
→ rejected
→ substrate does not move

Presenting the review grant for `repository.commit`
→ `MCGL.GRANT_SCOPE_EXCEEDED`

## Forbidden

```
AI → tool → canonical state
```

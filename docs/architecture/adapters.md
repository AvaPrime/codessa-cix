# Provider / adapter model

```
Capability
    ↓
Adapter
    ↓
Provider / substrate
```

A capability is an operation. An adapter fulfills it. A provider is the
substrate behind the adapter.

## Current implementation

| Adapter | Capabilities actually implemented | Status |
| --- | --- | --- |
| GitHub | `repository.read` (fixture snapshot), `repository.issue.create` (in-process projection), inbound `issue.opened` (simulated) | Vertical slice only |
| Model | `architectural_review` proposal via Grok when `XAI_API_KEY` is set, otherwise a local reasoner | Inference only |

There is no live GitHub API client. There is no Notion adapter. There is
no Lovable adapter. There is no real MCP server. There is no Bifrost
control plane in this repository.

## Named, not implemented

These names appear in the capability registry as `resolves_to` examples.
They are **not** integrations.

- OpenAI
- Anthropic
- Google Gemini
- xAI / Grok (inference path exists; not authority)
- Hugging Face
- Ollama
- Notion
- Lovable
- Bifrost

Do not invent credentials. Do not invent undocumented APIs. Do not claim
these adapters exist.

When an adapter is added it must:

1. Speak a capability, not a vendor primitive.
2. Read without a grant if the capability is read-only.
3. Write only after presenting a live grant.
4. Emit inbound events into CIX. Never write Codessa.

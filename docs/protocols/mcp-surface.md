# MCP surface

Specified names. Not a running MCP server.

| Name | Meaning |
| --- | --- |
| `codessa.request_capability` | Submit an intent. The primitive. Not `ask_grok`. |
| `codessa.present_grant` | Attach a grant id to a write capability. CIX does not recall admits. |
| `codessa.inspect_artifact` | Read a versioned artifact through an adapter. |
| `codessa.read_ledger` | Read immutable events. Never rewrite them. |
| `codessa.verify_proposal` | Ask MCGL to evaluate a proposal against contracts. |

Source: `src/lib/cix/capabilities.ts` `MCP_SURFACE`.

A future ChatGPT (or any) MCP client may sit at this edge. It will not
be the requester of record unless a verified participant identity is
attached. It will not be the boss.

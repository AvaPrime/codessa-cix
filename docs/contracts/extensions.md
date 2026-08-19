# Proposed extensions

These fields exist in the current TypeScript implementation
(`src/lib/cix/types.ts`). They are **not** frozen contract fields.

Do not treat them as canonical. Do not add them to `/contracts/*.json`
without an explicit human instruction to change a contract.

| Object | Field | Why the implementation has it | Frozen? |
| --- | --- | --- | --- |
| Capability | `title`, `group`, `description` | Registry display | No |
| Intent | `id`, `constraints`, `note` | Correlation and slice copy | No |
| Evidence | `id`, `produced_at` | Envelope identity | No |
| Proposal | `id`, `intent_id`, `body`, `findings`, `correction` | Human-readable proposal body | No |
| Decision | `id`, `proposal_id` | Correlation | No |
| Grant | `id`, `exchange_id`, `issued_at` | Token identity and ledger binding | No |
| Artifact | `id`, `exchange_id`, `kind`, `content` | Persistence of the projection | No |
| Event | `id`, `exchange_id`, `payload`, `at` | Ledger row | No |
| Reflection | `id`, `exchange_id` | Persistence | No |
| Canonical | `id`, `exchange_id`, `artifact_ref` | Persistence | No |

Ambiguity recorded: whether any of these must become frozen is **not
decided**. This file stops there.

import type { AuthorityClass } from "./types";

export type AuthorityRule = {
  id: AuthorityClass;
  title: string;
  mandate: string;
  may: string[];
  must_not: string[];
};

export const AUTHORITY: AuthorityRule[] = [
  {
    id: "cix",
    title: "CIX — Interoperability Exchange",
    mandate:
      "Boundary and coordination fabric. Heterogeneous systems exchange intents, proposals, evidence, artifacts, and events without transferring epistemic or governance authority.",
    may: [
      "Receive intents from MCP, API, SDK, or UI",
      "Resolve capabilities against the registry",
      "Route work to replaceable adapters",
      "Assemble evidence envelopes",
      "Project admitted decisions outward",
    ],
    must_not: [
      "Decide truth",
      "Commit canonical state",
      "Rewrite kernel rules",
      "Treat a model as the requester of record",
      "Remember an admit as if it were a write",
    ],
  },
  {
    id: "ecl",
    title: "ECL — Epistemic Control Layer",
    mandate:
      "Governs the trust and provenance boundary. Attests what entered the pipe, not what the world should become.",
    may: [
      "Hash and attest evidence envelopes",
      "Classify trust (claimed, observed, attested)",
      "Reject unattested or provenance-broken evidence",
    ],
    must_not: [
      "Commit canonical state",
      "Select the smartest model",
      "Rewrite capability contracts",
    ],
  },
  {
    id: "mcgl",
    title: "MCGL — Kernel",
    mandate:
      "Sole commit authority. Validates, transitions, and commits. Canonical state changes only here.",
    may: [
      "Validate proposals against frozen contracts",
      "Mint a bounded grant after an admit",
      "Authorize a write only when a live grant is presented",
      "Commit canonical state",
      "Emit immutable events",
    ],
    must_not: [
      "Call a model to decide truth",
      "Accept a write without a presented grant",
      "Treat exchange.sealed as state.committed",
      "Let an adapter or provider become authority",
    ],
  },
  {
    id: "crgf",
    title: "CRGF — Reflection",
    mandate:
      "Reads inbound substrate events against the grant and the contracts. Recommends a transition. Never performs one.",
    may: [
      "Observe an inbound event against the spent grant",
      "Recommend commit_knowledge, seal_only, or reject",
      "Name what the substrate must not become",
    ],
    must_not: [
      "Commit canonical state",
      "Mint grants",
      "Treat GitHub, Notion, or Lovable as governor",
    ],
  },
  {
    id: "bifrost",
    title: "Bifrost — Inference substrate",
    mandate:
      "Inference control plane only. Replaceable plumbing. Never epistemic authority.",
    may: ["Execute model calls", "Apply routing, cost, and latency policy"],
    must_not: [
      "Decide truth",
      "Persist canonical state",
      "Bypass ECL or MCGL",
    ],
  },
  {
    id: "model",
    title: "Model — Reasoning engine",
    mandate:
      "Interchangeable participant. Produces proposals. Never owns the artifact.",
    may: [
      "Reason, classify, summarize, critique, extract, plan",
      "Emit a proposal with authority_claim: none",
    ],
    must_not: [
      "Mutate artifacts",
      "Claim commit authority",
      "Become the requester of record",
    ],
  },
  {
    id: "adapter",
    title: "Adapter — Capability provider",
    mandate:
      "GitHub, Notion, Lovable, and future systems speak through capabilities. They are substrates, not governors.",
    may: [
      "Read under an authorized capability",
      "Write only after presenting a live grant",
      "Emit events into CIX",
    ],
    must_not: [
      "Become canonical authority",
      "Accept silent mutation from a model",
      "Skip the lawful pipe",
    ],
  },
  {
    id: "participant",
    title: "Participant — Authorized identity",
    mandate:
      "A human, agent, or system that requested a capability against an artifact under a contract. CIX does not know this as ChatGPT asking Grok.",
    may: ["Submit an intent", "Read projections they are authorized to see"],
    must_not: [
      "Impersonate MCGL",
      "Bypass identity at the edge",
      "Transfer their authority to a model",
    ],
  },
];

export const FROZEN_LAW = [
  "The edge is replaceable.",
  "Providers are replaceable.",
  "Models are replaceable.",
  "MCP is replaceable.",
  "Bifrost is replaceable.",
  "The contracts, event semantics, governance rules, and MCGL canonical state are not.",
] as const;

export const TRUST_ORDER: Record<"claimed" | "observed" | "attested", number> =
  {
    claimed: 0,
    observed: 1,
    attested: 2,
  };

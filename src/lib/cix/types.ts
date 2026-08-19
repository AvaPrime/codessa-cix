export type Json =
  | string
  | number
  | boolean
  | null
  | Json[]
  | { [key: string]: Json };

export type AuthorityClass =
  | "cix"
  | "ecl"
  | "mcgl"
  | "crgf"
  | "bifrost"
  | "model"
  | "adapter"
  | "participant";

export type CapabilityKind =
  | "reason"
  | "artifact"
  | "knowledge"
  | "event"
  | "compose";

export type AccessSurface = "mcp" | "api" | "sdk" | "ui";

export type TrustClass = "claimed" | "observed" | "attested";

export type ParticipantKind = "human" | "agent" | "system";

export type Substrate = "github" | "notion" | "lovable" | "memory" | "local";

export type Verdict = "admit" | "reject" | "defer";

export type ExchangeStatus = "running" | "sealed" | "rejected";

export type ArtifactStatus = "proposal" | "committed" | "rejected";

export type EventKind =
  | "intent.received"
  | "identity.verified"
  | "capability.resolved"
  | "adapter.invoked"
  | "github.snapshot"
  | "model.proposal"
  | "evidence.aggregated"
  | "ecl.attested"
  | "mcgl.validated"
  | "mcgl.rejected"
  | "grant.issued"
  | "grant.presented"
  | "write.authorized"
  | "artifact.proposed"
  | "github.issue.created"
  | "inbound.received"
  | "crgf.reflected"
  | "state.committed"
  | "exchange.sealed"
  | "exchange.rejected";

export type Intent = {
  id: string;
  participant: { id: string; kind: ParticipantKind; label: string };
  capability: string;
  artifact?: { substrate: Substrate; ref: string };
  contract: string;
  constraints: { [key: string]: string };
  evidence_policy: {
    min_trust: TrustClass;
    require_independent: boolean;
  };
  access: AccessSurface;
  note: string;
};

export type Evidence = {
  id: string;
  source: { kind: "adapter" | "model" | "kernel" | "human"; name: string };
  artifact_ref?: string;
  hash: string;
  trust: TrustClass;
  produced_at: string;
  payload: { [key: string]: Json };
};

export type Proposal = {
  id: string;
  intent_id: string;
  producer: { kind: "model" | "adapter" | "human"; name: string };
  claimed_transition: string;
  evidence_ids: string[];
  body: string;
  findings: string[];
  correction: string;
  authority_claim: "none";
};

export type Decision = {
  id: string;
  proposal_id: string | null;
  authority: "mcgl";
  verdict: Verdict;
  rule: string;
  reason: string;
};

export type Grant = {
  id: string;
  decision_id: string;
  exchange_id: string;
  participant_id: string;
  artifact_ref: string;
  allows: string[];
  consumed: boolean;
  issued_at: string;
  expires_at: string | null;
};

export type Reflection = {
  id: string;
  exchange_id: string;
  inbound_kind: string;
  observation: string;
  does_not: string;
  recommends: "commit_knowledge" | "seal_only" | "reject";
};

export type CanonicalFact = {
  id: string;
  exchange_id: string;
  kind: "knowledge";
  statement: string;
  artifact_ref: string;
  grant_id: string;
  hash: string;
};

export type CixEvent = {
  id: string;
  exchange_id: string;
  seq: number;
  kind: EventKind;
  prev_hash: string | null;
  hash: string;
  payload: { [key: string]: Json };
  at: string;
};

export type Artifact = {
  id: string;
  exchange_id: string;
  kind: string;
  ref: string;
  content: string;
  hash: string;
  status: ArtifactStatus;
};

export type StageLayer = "cix" | "adapter" | "ecl" | "mcgl" | "crgf" | "ledger";

export type Stage = {
  id: string;
  layer: StageLayer;
  title: string;
  summary: string;
  status: "ok" | "rejected" | "skipped";
  payload?: { [key: string]: Json };
};

export type ExchangeRecord = {
  id: string;
  status: ExchangeStatus;
  verdict: Verdict | null;
  summary: string;
  intent: Intent;
  stages: Stage[];
  evidence: Evidence[];
  proposal: Proposal | null;
  decision: Decision;
  grant: Grant | null;
  write_decision: Decision | null;
  reflection: Reflection | null;
  canonical: CanonicalFact | null;
  artifacts: Artifact[];
  events: CixEvent[];
  created_at: string;
  completed_at: string | null;
};

export type SlicePreset = "lawful" | "unlawful";

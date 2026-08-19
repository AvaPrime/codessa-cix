import { createIssue, inboundIssueOpened, readRepository } from "./adapters/github";
import { grokProposal } from "./adapters/model";
import { getCapability } from "./capabilities";
import { reflect } from "./crgf";
import { attest } from "./ecl";
import { digest, nid } from "./hash";
import {
  authorizeWrite,
  consumeGrant,
  decideCanonical,
  decideProposal,
  issueGrant,
} from "./mcgl";
import { KERNEL_REPO, snapshotText } from "./snapshot";
import type {
  CanonicalFact,
  CixEvent,
  Decision,
  EventKind,
  ExchangeRecord,
  Grant,
  Intent,
  Json,
  Proposal,
  Reflection,
  SlicePreset,
  Stage,
} from "./types";

export function buildIntent(input: {
  userId: string;
  label: string;
  preset: SlicePreset;
  access?: Intent["access"];
}): Intent {
  if (input.preset === "unlawful") {
    return {
      id: nid("int"),
      participant: { id: input.userId, kind: "human", label: input.label },
      capability: "repository.commit",
      artifact: { substrate: "github", ref: KERNEL_REPO.ref },
      contract: "grant",
      constraints: { silent: "true" },
      evidence_policy: { min_trust: "claimed", require_independent: false },
      access: input.access ?? "ui",
      note: "Unlawful write: commit without presenting a grant.",
    };
  }
  return {
    id: nid("int"),
    participant: { id: input.userId, kind: "human", label: input.label },
    capability: "architectural_review",
    artifact: { substrate: "github", ref: KERNEL_REPO.ref },
    contract: "intent",
    constraints: { producer: "grok", independent: "true" },
    evidence_policy: { min_trust: "claimed", require_independent: false },
    access: input.access ?? "ui",
    note: "Investigate why the repository violates the contract and propose a correction.",
  };
}

function emptyRecord(partial: {
  id: string;
  created_at: string;
  intent: Intent;
  stages: Stage[];
  events: CixEvent[];
  decision: Decision;
  summary: string;
  status: ExchangeRecord["status"];
  verdict: ExchangeRecord["verdict"];
  evidence?: ExchangeRecord["evidence"];
  proposal?: Proposal | null;
  grant?: Grant | null;
  write_decision?: Decision | null;
  reflection?: Reflection | null;
  canonical?: CanonicalFact | null;
  artifacts?: ExchangeRecord["artifacts"];
}): ExchangeRecord {
  return {
    evidence: [],
    proposal: null,
    grant: null,
    write_decision: null,
    reflection: null,
    canonical: null,
    artifacts: [],
    completed_at: new Date().toISOString(),
    ...partial,
  };
}

export async function runSlice(intent: Intent): Promise<ExchangeRecord> {
  const id = nid("ex");
  const created_at = new Date().toISOString();
  const stages: Stage[] = [];
  const events: CixEvent[] = [];
  let prev: string | null = null;

  const emit = (kind: EventKind, payload: { [key: string]: Json }) => {
    const seq = events.length + 1;
    const hash = digest({ seq, kind, prev, payload });
    const event: CixEvent = {
      id: nid("evt"),
      exchange_id: id,
      seq,
      kind,
      prev_hash: prev,
      hash,
      payload,
      at: new Date().toISOString(),
    };
    events.push(event);
    prev = hash;
    return event;
  };

  const stage = (s: Stage) => {
    stages.push(s);
  };

  emit("intent.received", {
    intent_id: intent.id,
    capability: intent.capability,
    access: intent.access,
  });
  stage({
    id: "intent",
    layer: "cix",
    title: "Intent received",
    summary: `${intent.participant.label} requested ${intent.capability} against ${intent.artifact?.ref ?? "∅"}.`,
    status: "ok",
    payload: { access: intent.access, contract: intent.contract },
  });

  emit("identity.verified", {
    participant: intent.participant.id,
    kind: intent.participant.kind,
  });
  stage({
    id: "identity",
    layer: "cix",
    title: "Identity verified",
    summary: "Authorized participant. Not a model name. Not ChatGPT asking Grok.",
    status: "ok",
    payload: { participant: intent.participant },
  });

  const cap = getCapability(intent.capability);
  emit("capability.resolved", {
    capability: intent.capability,
    known: Boolean(cap),
    writes: cap?.writes ?? false,
    requires_decision: cap?.requires_decision ?? false,
    resolves_to: cap?.resolves_to ?? [],
  });
  stage({
    id: "resolve",
    layer: "cix",
    title: "Capability resolved",
    summary: cap
      ? `${cap.id} → ${cap.resolves_to.join(", ")}`
      : "Unknown capability.",
    status: cap ? "ok" : "rejected",
    payload: cap
      ? { writes: cap.writes, requires_decision: cap.requires_decision }
      : undefined,
  });

  if (cap?.requires_decision) {
    const decision = authorizeWrite({
      grant: null,
      capability: intent.capability,
      artifact_ref: intent.artifact?.ref ?? "",
      participant_id: intent.participant.id,
    });
    emit("mcgl.rejected", { rule: decision.rule, reason: decision.reason });
    emit("exchange.rejected", { verdict: decision.verdict });
    stage({
      id: "write-gate",
      layer: "mcgl",
      title: "MCGL rejected the write",
      summary: decision.reason,
      status: "rejected",
      payload: { rule: decision.rule },
    });
    return emptyRecord({
      id,
      created_at,
      intent,
      stages,
      events,
      decision,
      status: "rejected",
      verdict: "reject",
      summary: decision.reason,
    });
  }

  emit("adapter.invoked", { adapter: "github", capability: "repository.read" });
  const snap = readRepository(intent.artifact?.ref ?? KERNEL_REPO.ref);
  const snapEvidence = attest({
    source: { kind: "adapter", name: "github" },
    artifact_ref: snap.repo.ref,
    trust: "observed",
    payload: {
      adapter: "github",
      ref: snap.repo.ref,
      hash: snap.hash,
      files: snap.files.map((f) => f.path),
      violation: snap.violation,
    },
  });
  emit("github.snapshot", {
    ref: snap.repo.ref,
    hash: snap.hash,
    files: snap.files.map((f) => f.path),
  });
  stage({
    id: "github",
    layer: "adapter",
    title: "GitHub snapshot",
    summary: `${snap.repo.ref} · ${snap.files.length} files · ${snap.hash.slice(0, 12)}`,
    status: "ok",
    payload: { violation: snap.violation, files: snap.files.map((f) => f.path) },
  });

  const model = await grokProposal({
    intentId: intent.id,
    snapshot: snapshotText(),
  });
  const proposal: Proposal = {
    ...model.proposal,
    evidence_ids: [snapEvidence.id],
  };
  const modelEvidence = attest({
    source: { kind: "model", name: model.producer },
    artifact_ref: snap.repo.ref,
    trust: model.via === "grok" ? "observed" : "claimed",
    payload: {
      producer: model.producer,
      via: model.via,
      findings: proposal.findings,
      correction: proposal.correction,
      authority_claim: proposal.authority_claim,
    },
  });
  emit("model.proposal", {
    producer: model.producer,
    via: model.via,
    authority_claim: proposal.authority_claim,
  });
  stage({
    id: "model",
    layer: "adapter",
    title: model.via === "grok" ? "Grok proposal" : "Local reasoner proposal",
    summary: `${model.producer} produced a proposal. authority_claim: none.`,
    status: "ok",
    payload: {
      via: model.via,
      findings: proposal.findings,
      correction: proposal.correction,
    },
  });

  const evidence = [snapEvidence, modelEvidence];
  emit("evidence.aggregated", {
    count: evidence.length,
    hashes: evidence.map((e) => e.hash),
  });
  stage({
    id: "evidence",
    layer: "cix",
    title: "Evidence aggregated",
    summary: `${evidence.length} envelopes. Trust: ${evidence.map((e) => e.trust).join(", ")}.`,
    status: "ok",
  });

  emit("ecl.attested", { ids: evidence.map((e) => e.id), intact: true });
  stage({
    id: "ecl",
    layer: "ecl",
    title: "ECL attested",
    summary: "Provenance intact. ECL does not decide the transition.",
    status: "ok",
    payload: { hashes: evidence.map((e) => e.hash.slice(0, 12)) },
  });

  const decision = decideProposal({ intent, evidence, proposal });
  if (decision.verdict !== "admit") {
    emit("mcgl.rejected", { rule: decision.rule, reason: decision.reason });
    emit("exchange.rejected", { verdict: decision.verdict });
    stage({
      id: "proposal-gate",
      layer: "mcgl",
      title: "MCGL rejected",
      summary: decision.reason,
      status: "rejected",
      payload: { rule: decision.rule },
    });
    return emptyRecord({
      id,
      created_at,
      intent,
      stages,
      events,
      decision,
      evidence,
      proposal,
      status: "rejected",
      verdict: decision.verdict,
      summary: decision.reason,
    });
  }

  emit("mcgl.validated", { rule: decision.rule, verdict: decision.verdict });
  stage({
    id: "proposal-gate",
    layer: "mcgl",
    title: "MCGL admitted the proposal",
    summary: "Admit is not a write. A grant must be minted and later presented.",
    status: "ok",
    payload: { rule: decision.rule, authority: decision.authority },
  });

  const minted = issueGrant({ decision, intent, exchange_id: id });
  if (!minted) {
    const noGrant = failClosed("MCGL.GRANT_NOT_MINTED", "Admit did not produce a grant.");
    emit("exchange.rejected", { verdict: "reject" });
    return emptyRecord({
      id,
      created_at,
      intent,
      stages,
      events,
      decision: noGrant,
      evidence,
      proposal,
      status: "rejected",
      verdict: "reject",
      summary: noGrant.reason,
    });
  }

  emit("grant.issued", {
    grant_id: minted.id,
    allows: minted.allows,
    artifact_ref: minted.artifact_ref,
    expires_at: minted.expires_at,
  });
  stage({
    id: "grant",
    layer: "mcgl",
    title: "Grant issued",
    summary: `Bounded token. Allows ${minted.allows.join(", ")}. Not repository.commit. Single use.`,
    status: "ok",
    payload: { grant_id: minted.id, allows: minted.allows },
  });

  emit("grant.presented", {
    grant_id: minted.id,
    capability: "repository.issue.create",
  });
  const writeDecision = authorizeWrite({
    grant: minted,
    capability: "repository.issue.create",
    artifact_ref: minted.artifact_ref,
    participant_id: intent.participant.id,
  });
  if (writeDecision.verdict !== "admit") {
    emit("mcgl.rejected", { rule: writeDecision.rule, reason: writeDecision.reason });
    emit("exchange.rejected", { verdict: writeDecision.verdict });
    stage({
      id: "write-gate",
      layer: "mcgl",
      title: "Granted write rejected",
      summary: writeDecision.reason,
      status: "rejected",
      payload: { rule: writeDecision.rule },
    });
    return emptyRecord({
      id,
      created_at,
      intent,
      stages,
      events,
      decision,
      evidence,
      proposal,
      grant: minted,
      write_decision: writeDecision,
      status: "rejected",
      verdict: "reject",
      summary: writeDecision.reason,
    });
  }

  emit("write.authorized", {
    grant_id: minted.id,
    capability: "repository.issue.create",
    rule: writeDecision.rule,
  });
  stage({
    id: "write-gate",
    layer: "mcgl",
    title: "Write authorized",
    summary: "Grant presented. Scope holds. Adapter may now project — not commit source.",
    status: "ok",
    payload: { rule: writeDecision.rule },
  });

  const spent = consumeGrant(minted);
  const issue = createIssue({
    exchange_id: id,
    title: `Restore adapter boundary — ${snap.violation.symbol}`,
    body: `${proposal.body}\n\n## Correction\n${proposal.correction}\n\n## Grant\n${spent.id} authorizes repository.issue.create only.\n`,
  });
  emit("artifact.proposed", { ref: issue.ref, hash: issue.hash });
  emit("github.issue.created", { ref: issue.ref, status: issue.status });
  stage({
    id: "artifact",
    layer: "adapter",
    title: "Projection written",
    summary: `${issue.ref} opened as a proposal. Not a merge. Not canonical state.`,
    status: "ok",
    payload: { ref: issue.ref, status: issue.status },
  });

  const inbound = inboundIssueOpened(issue);
  emit("inbound.received", {
    kind: inbound.kind,
    ref: inbound.ref,
    source: inbound.source,
  });
  stage({
    id: "inbound",
    layer: "adapter",
    title: "Inbound event",
    summary: `${inbound.kind} on ${inbound.ref}. Substrate emits. It does not govern.`,
    status: "ok",
    payload: { kind: inbound.kind, ref: inbound.ref },
  });

  const inboundEvidence = attest({
    source: { kind: "adapter", name: "github" },
    artifact_ref: inbound.ref,
    trust: "observed",
    payload: {
      kind: inbound.kind,
      ref: inbound.ref,
      hash: inbound.hash,
      status: inbound.status,
    },
  });
  evidence.push(inboundEvidence);
  emit("ecl.attested", { ids: [inboundEvidence.id], intact: true, inbound: true });
  stage({
    id: "ecl-inbound",
    layer: "ecl",
    title: "ECL attested inbound",
    summary: "Provenance of the echo is intact. Still not a decision.",
    status: "ok",
    payload: { hash: inboundEvidence.hash.slice(0, 12) },
  });

  const reflection = reflect({
    exchange_id: id,
    inbound_kind: inbound.kind,
    inbound_ref: inbound.ref,
    grant: spent,
    projection: issue,
  });
  emit("crgf.reflected", {
    reflection_id: reflection.id,
    recommends: reflection.recommends,
  });
  stage({
    id: "crgf",
    layer: "crgf",
    title: "CRGF reflected",
    summary: reflection.observation,
    status: reflection.recommends === "reject" ? "rejected" : "ok",
    payload: { recommends: reflection.recommends, does_not: reflection.does_not },
  });

  const canonical = decideCanonical({
    grant: spent,
    reflection,
    inbound: inboundEvidence,
    projection_ref: issue.ref,
  });
  if (canonical.decision.verdict !== "admit" || !canonical.fact) {
    emit("mcgl.rejected", {
      rule: canonical.decision.rule,
      reason: canonical.decision.reason,
    });
    emit("exchange.sealed", { verdict: canonical.decision.verdict, committed: false });
    stage({
      id: "canonical",
      layer: "mcgl",
      title: "No canonical commit",
      summary: canonical.decision.reason,
      status: canonical.decision.verdict === "defer" ? "skipped" : "rejected",
      payload: { rule: canonical.decision.rule },
    });
    stage({
      id: "seal",
      layer: "ledger",
      title: "Exchange sealed",
      summary: "Ledger intact. Canonical state unchanged.",
      status: "ok",
    });
    return emptyRecord({
      id,
      created_at,
      intent,
      stages,
      events,
      decision,
      evidence,
      proposal,
      grant: spent,
      write_decision: writeDecision,
      reflection,
      status: "sealed",
      verdict: canonical.decision.verdict,
      summary: canonical.decision.reason,
      artifacts: [issue],
    });
  }

  emit("state.committed", {
    fact_id: canonical.fact.id,
    hash: canonical.fact.hash,
    kind: canonical.fact.kind,
  });
  stage({
    id: "canonical",
    layer: "mcgl",
    title: "Canonical knowledge committed",
    summary: canonical.fact.statement,
    status: "ok",
    payload: { rule: canonical.decision.rule, hash: canonical.fact.hash.slice(0, 12) },
  });

  emit("exchange.sealed", {
    verdict: "admit",
    committed: true,
    fact_id: canonical.fact.id,
  });
  stage({
    id: "seal",
    layer: "ledger",
    title: "Exchange sealed",
    summary: "Ledger intact. Knowledge committed. Source unchanged. Sealed is not merged.",
    status: "ok",
  });

  return emptyRecord({
    id,
    created_at,
    intent,
    stages,
    events,
    decision,
    evidence,
    proposal,
    grant: spent,
    write_decision: writeDecision,
    reflection,
    canonical: canonical.fact,
    artifacts: [issue],
    status: "sealed",
    verdict: "admit",
    summary: `Sealed. Grant spent. ${issue.ref} projected. Knowledge committed. Source not mutated.`,
  });
}

function failClosed(rule: string, reason: string): Decision {
  return {
    id: nid("dec"),
    proposal_id: null,
    authority: "mcgl",
    verdict: "reject",
    rule,
    reason,
  };
}

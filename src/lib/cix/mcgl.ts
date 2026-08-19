import { getCapability } from "./capabilities";
import { envelopeIntact, meetsTrust } from "./ecl";
import { digest, nid } from "./hash";
import { VIOLATION } from "./snapshot";
import type {
  CanonicalFact,
  Decision,
  Evidence,
  Grant,
  Intent,
  Proposal,
  Reflection,
} from "./types";

function fail(
  rule: string,
  reason: string,
  proposal_id: string | null = null,
): Decision {
  return {
    id: nid("dec"),
    proposal_id,
    authority: "mcgl",
    verdict: "reject",
    rule,
    reason,
  };
}

export function decideProposal(input: {
  intent: Intent;
  evidence: Evidence[];
  proposal: Proposal | null;
}): Decision {
  const cap = getCapability(input.intent.capability);
  if (!cap) {
    return fail("MCGL.UNKNOWN_CAPABILITY", "Capability is not in the registry.");
  }
  if (cap.requires_decision) {
    return fail(
      "MCGL.WRITE_IS_NOT_A_PROPOSAL",
      `${cap.id} is a write. Present a grant. Do not ask MCGL to invent one.`,
    );
  }
  if (input.evidence.length === 0) {
    return fail("MCGL.EVIDENCE_REQUIRED", "A transition without evidence is not admissible.");
  }
  for (const ev of input.evidence) {
    if (!envelopeIntact(ev)) {
      return fail("MCGL.PROVENANCE_BROKEN", `Evidence ${ev.id} failed its hash check.`);
    }
    if (!meetsTrust(ev.trust, input.intent.evidence_policy.min_trust)) {
      return fail(
        "MCGL.TRUST_FLOOR",
        `Evidence ${ev.id} is ${ev.trust}; policy requires ${input.intent.evidence_policy.min_trust}.`,
      );
    }
  }
  if (!input.proposal) {
    return fail("MCGL.PROPOSAL_REQUIRED", "Nothing was proposed. MCGL will not invent a transition.");
  }
  if (input.proposal.authority_claim !== "none") {
    return fail(
      "MCGL.AUTHORITY_USURPATION",
      "A proposal that claims authority is rejected before it is read.",
    );
  }
  const citesSnapshot = input.evidence.some((e) => e.source.name === "github");
  if (cap.id === "architectural_review" && !citesSnapshot) {
    return fail(
      "MCGL.ARTIFACT_REQUIRED",
      "architectural_review requires a GitHub snapshot in the evidence set.",
    );
  }
  if (
    cap.id === "architectural_review" &&
    !input.proposal.correction.toLowerCase().includes("persistcanonical") &&
    !input.proposal.body.toLowerCase().includes("persistcanonical")
  ) {
    return fail(
      "MCGL.CORRECTION_MUST_RESTORE_BOUNDARY",
      `The correction must address ${VIOLATION.symbol} in ${VIOLATION.path}.`,
    );
  }
  return {
    id: nid("dec"),
    proposal_id: input.proposal.id,
    authority: "mcgl",
    verdict: "admit",
    rule: "MCGL.ADMIT_PROPOSAL",
    reason:
      "Evidence meets policy, the producer claims no authority, and the correction restores the adapter boundary. This admit is not a write.",
  };
}

export function issueGrant(input: {
  decision: Decision;
  intent: Intent;
  exchange_id: string;
}): Grant | null {
  if (input.decision.verdict !== "admit") return null;
  if (input.intent.capability !== "architectural_review") return null;
  const issued_at = new Date().toISOString();
  return {
    id: nid("grn"),
    decision_id: input.decision.id,
    exchange_id: input.exchange_id,
    participant_id: input.intent.participant.id,
    artifact_ref: input.intent.artifact?.ref ?? "",
    allows: ["repository.issue.create"],
    consumed: false,
    issued_at,
    expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  };
}

export function authorizeWrite(input: {
  grant: Grant | null;
  capability: string;
  artifact_ref: string;
  participant_id: string;
}): Decision {
  const cap = getCapability(input.capability);
  if (!cap) {
    return fail("MCGL.UNKNOWN_CAPABILITY", "Capability is not in the registry.");
  }
  if (!cap.requires_decision) {
    return fail(
      "MCGL.GRANT_NOT_REQUIRED",
      `${cap.id} is not a write. Do not present a grant.`,
    );
  }
  if (!input.grant) {
    return fail(
      "MCGL.WRITE_REQUIRES_ADMITTED_DECISION",
      `${cap.id} writes a substrate. Present a grant minted by MCGL. CIX does not remember that it meant to write.`,
    );
  }
  if (input.grant.consumed) {
    return fail("MCGL.GRANT_CONSUMED", "This grant has already been spent.");
  }
  if (input.grant.expires_at && Date.parse(input.grant.expires_at) <= Date.now()) {
    return fail("MCGL.GRANT_EXPIRED", "This grant is no longer valid.");
  }
  if (input.grant.participant_id !== input.participant_id) {
    return fail("MCGL.GRANT_WRONG_PARTICIPANT", "Grant is bound to another participant.");
  }
  if (input.grant.artifact_ref !== input.artifact_ref) {
    return fail("MCGL.GRANT_WRONG_ARTIFACT", "Grant is bound to another artifact.");
  }
  if (!input.grant.allows.includes(input.capability)) {
    return fail(
      "MCGL.GRANT_SCOPE_EXCEEDED",
      `${input.capability} is not in this grant. Allowed: ${input.grant.allows.join(", ")}. An admitted review is not a merge.`,
    );
  }
  return {
    id: nid("dec"),
    proposal_id: null,
    authority: "mcgl",
    verdict: "admit",
    rule: "MCGL.AUTHORIZE_WRITE",
    reason: `Grant ${input.grant.id} authorizes ${input.capability} against ${input.artifact_ref}. Single use.`,
  };
}

export function consumeGrant(grant: Grant): Grant {
  return { ...grant, consumed: true };
}

export function decideCanonical(input: {
  grant: Grant;
  reflection: Reflection;
  inbound: Evidence;
  projection_ref: string;
}): { decision: Decision; fact: CanonicalFact | null } {
  if (!envelopeIntact(input.inbound)) {
    return {
      decision: fail("MCGL.PROVENANCE_BROKEN", "Inbound event failed its hash check."),
      fact: null,
    };
  }
  if (input.inbound.source.name !== "github") {
    return {
      decision: fail("MCGL.INBOUND_SOURCE", "Inbound event is not from an authorized adapter."),
      fact: null,
    };
  }
  if (!input.grant.consumed) {
    return {
      decision: fail("MCGL.GRANT_NOT_SPENT", "Canonical commit requires a spent grant."),
      fact: null,
    };
  }
  if (input.reflection.recommends === "reject") {
    return {
      decision: fail("MCGL.REFLECTION_REJECTS", input.reflection.observation),
      fact: null,
    };
  }
  if (input.reflection.recommends === "seal_only") {
    return {
      decision: {
        id: nid("dec"),
        proposal_id: null,
        authority: "mcgl",
        verdict: "defer",
        rule: "MCGL.SEAL_WITHOUT_COMMIT",
        reason: "Reflection does not justify a canonical transition. Seal the exchange only.",
      },
      fact: null,
    };
  }

  const statement = `Admitted correction outstanding on ${input.grant.artifact_ref}: remove ${VIOLATION.symbol} from ${VIOLATION.path}. Projection ${input.projection_ref} is not a merge. Source is unchanged.`;
  const fact: CanonicalFact = {
    id: nid("can"),
    exchange_id: input.grant.exchange_id,
    kind: "knowledge",
    statement,
    artifact_ref: input.grant.artifact_ref,
    grant_id: input.grant.id,
    hash: digest(statement),
  };
  return {
    decision: {
      id: nid("dec"),
      proposal_id: null,
      authority: "mcgl",
      verdict: "admit",
      rule: "MCGL.COMMIT_KNOWLEDGE",
      reason:
        "Inbound event matches the granted projection. CRGF recommends knowledge. Source is not mutated. This is the only canonical transition.",
    },
    fact,
  };
}

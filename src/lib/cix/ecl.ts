import { digest, nid } from "./hash";
import type { Evidence, Json, TrustClass } from "./types";

export function attest(input: {
  source: Evidence["source"];
  artifact_ref?: string;
  trust: TrustClass;
  payload: { [key: string]: Json };
}): Evidence {
  const hash = digest(input.payload);
  return {
    id: nid("ev"),
    source: input.source,
    artifact_ref: input.artifact_ref,
    hash,
    trust: input.trust,
    produced_at: new Date().toISOString(),
    payload: input.payload,
  };
}

export function envelopeIntact(evidence: Evidence): boolean {
  return evidence.hash === digest(evidence.payload);
}

export function meetsTrust(got: TrustClass, min: TrustClass): boolean {
  const order = { claimed: 0, observed: 1, attested: 2 };
  return order[got] >= order[min];
}

import { nid } from "./hash";
import type { Artifact, Grant, Reflection } from "./types";

export function reflect(input: {
  exchange_id: string;
  inbound_kind: string;
  inbound_ref: string;
  grant: Grant;
  projection: Artifact;
}): Reflection {
  const matches =
    input.inbound_kind === "github.issue.opened" &&
    input.inbound_ref === input.projection.ref &&
    input.grant.consumed &&
    input.grant.allows.includes("repository.issue.create");

  if (!matches) {
    return {
      id: nid("ref"),
      exchange_id: input.exchange_id,
      inbound_kind: input.inbound_kind,
      observation: "Inbound event does not match the granted projection.",
      does_not: "Treat an unmatched substrate event as authority.",
      recommends: "reject",
    };
  }

  return {
    id: nid("ref"),
    exchange_id: input.exchange_id,
    inbound_kind: input.inbound_kind,
    observation: `${input.inbound_ref} is an echo of a granted write. The substrate confirms a proposal exists. It has not restored the adapter boundary in source.`,
    does_not:
      "Treat GitHub as governor. Merge code. Elevate a projection to canonical implementation.",
    recommends: "commit_knowledge",
  };
}

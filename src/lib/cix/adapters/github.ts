import { digest, nid } from "../hash";
import { KERNEL_REPO, SNAPSHOT_FILES, snapshotText, VIOLATION } from "../snapshot";
import type { Artifact } from "../types";

export function readRepository(ref: string) {
  const text = snapshotText();
  return {
    ok: true as const,
    adapter: "github",
    capability: "repository.read",
    repo: { ...KERNEL_REPO, requested: ref },
    files: SNAPSHOT_FILES,
    violation: VIOLATION,
    hash: digest(text),
    bytes: text.length,
  };
}

export function createIssue(input: {
  exchange_id: string;
  title: string;
  body: string;
}): Artifact {
  const number = 41;
  const ref = `${KERNEL_REPO.title}#${number}`;
  const content = `# ${input.title}\n\n${input.body}\n`;
  return {
    id: nid("art"),
    exchange_id: input.exchange_id,
    kind: "github.issue",
    ref,
    content,
    hash: digest(content),
    status: "proposal",
  };
}

export function inboundIssueOpened(issue: Artifact) {
  return {
    kind: "github.issue.opened" as const,
    source: "github",
    ref: issue.ref,
    hash: issue.hash,
    status: issue.status,
    number: 41,
  };
}

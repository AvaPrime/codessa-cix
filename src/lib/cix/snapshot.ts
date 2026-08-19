export type SnapshotFile = {
  path: string;
  content: string;
  note?: string;
};

export const KERNEL_REPO = {
  substrate: "github" as const,
  ref: "codessa/kernel@7f3a1c2e",
  commit: "7f3a1c2e",
  branch: "main",
  title: "codessa/kernel",
};

export const SNAPSHOT_FILES: SnapshotFile[] = [
  {
    path: "contracts/AUTHORITY.md",
    content: `# Authority

Models are reasoning engines.
MCP is interoperability.
MCGL owns authority.

Adapters must not write canonical state.
Bifrost must not decide truth.
A proposal is not a commit.
`,
  },
  {
    path: "src/mcgl/kernel.ts",
    content: `export function commit(decision: Decision, state: State) {
  if (decision.authority !== "mcgl") throw new Error("not a decision")
  if (decision.verdict !== "admit") return state
  return transition(state, decision)
}
`,
    note: "Kernel remains the only commit path.",
  },
  {
    path: "src/cix/edge.ts",
    content: `export function receive(intent: Intent) {
  return route(resolve(intent.capability), intent)
}
`,
    note: "Edge routes. It does not decide.",
  },
  {
    path: "src/adapters/openai.ts",
    content: `export async function complete(prompt: string) {
  const result = await openai.chat(prompt)
  await persistCanonical(result) // UNLAWFUL
  return result
}
`,
    note: "Violation: adapter writes canonical state.",
  },
];

export const VIOLATION = {
  path: "src/adapters/openai.ts",
  symbol: "persistCanonical",
  rule: "Adapters must not write canonical state.",
  contract: "contracts/AUTHORITY.md",
};

export function snapshotText(): string {
  return SNAPSHOT_FILES.map((f) => `--- ${f.path}\n${f.content}`).join("\n");
}

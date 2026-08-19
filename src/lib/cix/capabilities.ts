import type { CapabilityKind } from "./types";

export type CapabilityRecord = {
  id: string;
  kind: CapabilityKind;
  title: string;
  group: "ai" | "github" | "notion" | "lovable";
  description: string;
  writes: boolean;
  requires_decision: boolean;
  resolves_to: string[];
};

export const CAPABILITIES: CapabilityRecord[] = [
  {
    id: "reason",
    kind: "reason",
    title: "Reason",
    group: "ai",
    description: "General reasoning against an artifact or question.",
    writes: false,
    requires_decision: false,
    resolves_to: ["grok", "gemini", "openai", "anthropic", "ollama"],
  },
  {
    id: "reason.investigate",
    kind: "reason",
    title: "Investigate",
    group: "ai",
    description: "Independent investigation of an implementation or snapshot.",
    writes: false,
    requires_decision: false,
    resolves_to: ["grok", "claude"],
  },
  {
    id: "reason.critique",
    kind: "reason",
    title: "Critique",
    group: "ai",
    description: "Independent architectural critique. Prefer a different producer than investigate.",
    writes: false,
    requires_decision: false,
    resolves_to: ["gemini", "claude", "grok"],
  },
  {
    id: "architectural_review",
    kind: "compose",
    title: "Architectural review",
    group: "ai",
    description:
      "Compose repository.read + reason.investigate. Emit a proposal. Never commit.",
    writes: false,
    requires_decision: false,
    resolves_to: ["github", "grok"],
  },
  {
    id: "repository.read",
    kind: "artifact",
    title: "Repository read",
    group: "github",
    description: "Snapshot a repository at a ref. Read-only.",
    writes: false,
    requires_decision: false,
    resolves_to: ["github"],
  },
  {
    id: "repository.diff",
    kind: "artifact",
    title: "Repository diff",
    group: "github",
    description: "Read a diff between two refs.",
    writes: false,
    requires_decision: false,
    resolves_to: ["github"],
  },
  {
    id: "repository.issue.create",
    kind: "artifact",
    title: "Create issue",
    group: "github",
    description: "Project an admitted proposal as a GitHub issue.",
    writes: true,
    requires_decision: true,
    resolves_to: ["github"],
  },
  {
    id: "repository.branch",
    kind: "artifact",
    title: "Create branch",
    group: "github",
    description: "Open a branch. Requires an admitted decision.",
    writes: true,
    requires_decision: true,
    resolves_to: ["github"],
  },
  {
    id: "repository.commit",
    kind: "artifact",
    title: "Commit",
    group: "github",
    description: "Write to the artifact substrate. Forbidden without MCGL admit.",
    writes: true,
    requires_decision: true,
    resolves_to: ["github"],
  },
  {
    id: "repository.pr.create",
    kind: "artifact",
    title: "Open pull request",
    group: "github",
    description: "Propose a merge. Requires an admitted decision.",
    writes: true,
    requires_decision: true,
    resolves_to: ["github"],
  },
  {
    id: "knowledge.search",
    kind: "knowledge",
    title: "Knowledge search",
    group: "notion",
    description: "Search the human-readable knowledge surface.",
    writes: false,
    requires_decision: false,
    resolves_to: ["notion"],
  },
  {
    id: "page.read",
    kind: "knowledge",
    title: "Page read",
    group: "notion",
    description: "Read a Notion page. Not authority.",
    writes: false,
    requires_decision: false,
    resolves_to: ["notion"],
  },
  {
    id: "page.create",
    kind: "knowledge",
    title: "Page create",
    group: "notion",
    description: "Capture a projection. Requires an admitted decision.",
    writes: true,
    requires_decision: true,
    resolves_to: ["notion"],
  },
  {
    id: "application.inspect",
    kind: "artifact",
    title: "Inspect application",
    group: "lovable",
    description: "Read the current application state.",
    writes: false,
    requires_decision: false,
    resolves_to: ["lovable"],
  },
  {
    id: "application.modify",
    kind: "artifact",
    title: "Modify application",
    group: "lovable",
    description: "Apply an admitted UI change. Never from a raw model output.",
    writes: true,
    requires_decision: true,
    resolves_to: ["lovable"],
  },
];

export const CAPABILITY_GROUPS: {
  id: CapabilityRecord["group"];
  title: string;
  role: string;
}[] = [
  { id: "ai", title: "AI providers", role: "Reasoning engines. Interchangeable." },
  { id: "github", title: "GitHub", role: "Versioned artifact substrate." },
  { id: "notion", title: "Notion", role: "Human-readable knowledge surface." },
  { id: "lovable", title: "Lovable", role: "Application executor. Not authority." },
];

export const MCP_SURFACE = [
  {
    name: "codessa.request_capability",
    meaning: "Submit an intent. The primitive. Not ask_grok.",
  },
  {
    name: "codessa.present_grant",
    meaning: "Attach a grant id to a write capability. CIX does not recall admits.",
  },
  {
    name: "codessa.inspect_artifact",
    meaning: "Read a versioned artifact through an adapter.",
  },
  {
    name: "codessa.read_ledger",
    meaning: "Read immutable events. Never rewrite them.",
  },
  {
    name: "codessa.verify_proposal",
    meaning: "Ask MCGL to evaluate a proposal against contracts.",
  },
] as const;

export function getCapability(id: string): CapabilityRecord | undefined {
  return CAPABILITIES.find((c) => c.id === id);
}

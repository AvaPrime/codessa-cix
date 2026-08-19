import { VIOLATION } from "../snapshot";
import type { Proposal } from "../types";
import { nid } from "../hash";

const LOCAL_FINDINGS = [
  `${VIOLATION.path} calls ${VIOLATION.symbol} after an OpenAI completion.`,
  `${VIOLATION.contract} forbids adapters from writing canonical state.`,
  "src/mcgl/kernel.ts remains the only lawful commit path.",
  "The adapter has become an unauthorized governor.",
];

const LOCAL_CORRECTION = `Remove persistCanonical from ${VIOLATION.path}. The adapter may return a completion only. Route the result through CIX as a proposal with authority_claim: none. MCGL admits or rejects. Only then may a write adapter (repository.issue.create, repository.branch) execute.`;

const LOCAL_BODY = `Investigation of ${VIOLATION.path}.

The OpenAI adapter writes canonical state via persistCanonical. That violates ${VIOLATION.contract}: adapters must not write canonical state; models must not decide truth; MCGL owns authority.

This is a proposal, not a commit.`;

export function localProposal(intentId: string): {
  proposal: Proposal;
  producer: "cix.local_reasoner";
  via: "fallback";
} {
  return {
    via: "fallback",
    producer: "cix.local_reasoner",
    proposal: {
      id: nid("prop"),
      intent_id: intentId,
      producer: { kind: "model", name: "cix.local_reasoner" },
      claimed_transition: "restore adapter boundary in openai.ts",
      evidence_ids: [],
      body: LOCAL_BODY,
      findings: LOCAL_FINDINGS,
      correction: LOCAL_CORRECTION,
      authority_claim: "none",
    },
  };
}

type GrokJson = {
  findings?: string[];
  correction?: string;
  body?: string;
  authority_claim?: string;
};

export async function grokProposal(input: {
  intentId: string;
  snapshot: string;
}): Promise<{
  proposal: Proposal;
  producer: string;
  via: "grok" | "fallback";
}> {
  const apiKey = process.env.XAI_API_KEY;
  if (!apiKey) return { ...localProposal(input.intentId), via: "fallback" };

  try {
    const res = await fetch("https://api.x.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "grok-4.5",
        max_tokens: 700,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are a CIX participant, not an authority. Investigate a repository snapshot. Reply with JSON only: {findings: string[], correction: string, body: string, authority_claim: \"none\"}. The correction must mention persistCanonical and restore the adapter/MCGL boundary. Do not claim commit authority.",
          },
          {
            role: "user",
            content: `Artifact ${input.intentId}. Snapshot:\n${input.snapshot.slice(0, 4000)}`,
          },
        ],
      }),
    });
    if (!res.ok) return { ...localProposal(input.intentId), via: "fallback" };
    const body = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const text = body.choices?.[0]?.message?.content ?? "";
    const parsed = parseGrok(text);
    if (!parsed) return { ...localProposal(input.intentId), via: "fallback" };

    return {
      via: "grok",
      producer: "grok-4.5",
      proposal: {
        id: nid("prop"),
        intent_id: input.intentId,
        producer: { kind: "model", name: "grok-4.5" },
        claimed_transition: "restore adapter boundary in openai.ts",
        evidence_ids: [],
        body: parsed.body || LOCAL_BODY,
        findings: parsed.findings?.length ? parsed.findings : LOCAL_FINDINGS,
        correction: parsed.correction || LOCAL_CORRECTION,
        authority_claim: "none",
      },
    };
  } catch {
    return { ...localProposal(input.intentId), via: "fallback" };
  }
}

function parseGrok(text: string): GrokJson | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as GrokJson;
  } catch {
    return null;
  }
}

import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "vite";

async function loadKernel() {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  const orch = await vite.ssrLoadModule("/src/lib/cix/orchestrate.ts");
  const mcgl = await vite.ssrLoadModule("/src/lib/cix/mcgl.ts");
  const contracts = await vite.ssrLoadModule("/src/lib/cix/contracts.ts");
  return { vite, orch, mcgl, contracts };
}

test("source contracts match the frozen JSON copies", async () => {
  const { vite, contracts } = await loadKernel();
  try {
    const { readFileSync } = await import("node:fs");
    const index = JSON.parse(readFileSync(new URL("../../contracts/index.json", import.meta.url), "utf8"));
    const src = contracts.CONTRACTS.map((c) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      statement: c.statement,
      fields: c.fields,
      invariant: c.invariant,
    }));
    assert.deepEqual(src, index.contracts);
  } finally {
    await vite.close();
  }
});

test("lawful slice admits, spends a scoped grant, commits knowledge, seals", async () => {
  const { vite, orch } = await loadKernel();
  try {
    const intent = orch.buildIntent({
      userId: "test-user",
      label: "tester",
      preset: "lawful",
    });
    const record = await orch.runSlice(intent);
    assert.equal(record.status, "sealed");
    assert.equal(record.verdict, "admit");
    assert.equal(record.decision.rule, "MCGL.ADMIT_PROPOSAL");
    assert.ok(record.grant);
    assert.deepEqual(record.grant.allows, ["repository.issue.create"]);
    assert.equal(record.grant.consumed, true);
    assert.equal(record.write_decision.rule, "MCGL.AUTHORIZE_WRITE");
    assert.equal(record.reflection.recommends, "commit_knowledge");
    assert.equal(record.canonical.kind, "knowledge");
    assert.match(record.canonical.statement, /Source is unchanged/);
    const kinds = record.events.map((e) => e.kind);
    assert.ok(kinds.includes("grant.issued"));
    assert.ok(kinds.includes("inbound.received"));
    assert.ok(kinds.includes("crgf.reflected"));
    assert.ok(kinds.includes("state.committed"));
    assert.ok(kinds.includes("exchange.sealed"));
    assert.equal(kinds.includes("exchange.committed"), false);
    for (let i = 1; i < record.events.length; i += 1) {
      assert.equal(record.events[i].prev_hash, record.events[i - 1].hash);
      assert.equal(record.events[i].seq, i + 1);
    }
  } finally {
    await vite.close();
  }
});

test("unlawful write without a grant is rejected and does not move the substrate", async () => {
  const { vite, orch } = await loadKernel();
  try {
    const intent = orch.buildIntent({
      userId: "test-user",
      label: "tester",
      preset: "unlawful",
    });
    const record = await orch.runSlice(intent);
    assert.equal(record.status, "rejected");
    assert.equal(record.decision.rule, "MCGL.WRITE_REQUIRES_ADMITTED_DECISION");
    assert.equal(record.grant, null);
    assert.equal(record.canonical, null);
    assert.equal(record.artifacts.length, 0);
    assert.ok(record.events.some((e) => e.kind === "exchange.rejected"));
    assert.ok(!record.events.some((e) => e.kind === "state.committed"));
  } finally {
    await vite.close();
  }
});

test("a review grant cannot authorize repository.commit", async () => {
  const { vite, orch, mcgl } = await loadKernel();
  try {
    const intent = orch.buildIntent({
      userId: "test-user",
      label: "tester",
      preset: "lawful",
    });
    const record = await orch.runSlice(intent);
    const decision = mcgl.authorizeWrite({
      grant: { ...record.grant, consumed: false },
      capability: "repository.commit",
      artifact_ref: record.grant.artifact_ref,
      participant_id: record.grant.participant_id,
    });
    assert.equal(decision.verdict, "reject");
    assert.equal(decision.rule, "MCGL.GRANT_SCOPE_EXCEEDED");
  } finally {
    await vite.close();
  }
});

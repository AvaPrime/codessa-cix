import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

const FROZEN_IDS = [
  "capability",
  "intent",
  "evidence",
  "proposal",
  "decision",
  "grant",
  "artifact",
  "event",
  "reflection",
  "canonical",
];

function loadJson(rel) {
  return JSON.parse(readFileSync(join(root, rel), "utf8"));
}

test("ten frozen contracts are present and marked frozen", () => {
  const index = loadJson("contracts/index.json");
  assert.equal(index.status, "frozen");
  assert.deepEqual(
    index.contracts.map((c) => c.id),
    FROZEN_IDS,
  );
  for (const c of index.contracts) {
    assert.equal(c.status, "frozen");
    assert.ok(c.statement.length > 0);
    assert.ok(c.invariant.length > 0);
    assert.ok(c.fields.length > 0);
    assert.ok(c.fields.every((f) => f.name && f.meaning));
  }
});

test("per-contract JSON matches the index and schemas require frozen fields", () => {
  const index = loadJson("contracts/index.json");
  for (const c of index.contracts) {
    const file = loadJson(`contracts/${c.id}.json`);
    assert.deepEqual(file, c);
    const schema = loadJson(`schemas/${c.id}.schema.json`);
    assert.deepEqual(schema.required, c.fields.map((f) => f.name));
    assert.equal(schema["x-cix"].status, "frozen");
  }
});

test("capability primitive is request_capability, not ask_grok", () => {
  const cap = loadJson("contracts/capability.json");
  assert.match(cap.invariant, /request_capability/);
  assert.match(cap.invariant, /ask_grok/);
  assert.match(cap.statement, /Providers are not the primitive/);
});

test("admit is not a write; review grant cannot commit", () => {
  const decision = loadJson("contracts/decision.json");
  assert.match(decision.statement, /not a write/);
  const grant = loadJson("contracts/grant.json");
  assert.match(grant.invariant, /repository\.commit is never in a review grant/);
});

test("sealed is not committed", () => {
  const event = loadJson("contracts/event.json");
  const canonical = loadJson("contracts/canonical.json");
  assert.match(event.invariant, /Sealed ≠ committed|Sealed != committed|sealed/i);
  assert.match(canonical.invariant, /state\.committed/);
  assert.match(canonical.invariant, /exchange\.sealed/);
});

test("config names the frozen set and the verbs", () => {
  const cfg = loadJson("config/cix.json");
  assert.deepEqual(cfg.frozen_contracts, FROZEN_IDS);
  assert.equal(cfg.commit_authority, "mcgl");
  assert.equal(cfg.canonical_verb, "state.committed");
  assert.equal(cfg.seal_verb, "exchange.sealed");
  assert.equal(cfg.forbidden_primitive, "ask_grok()");
});

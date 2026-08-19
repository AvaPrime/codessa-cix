import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { buildIntent, runSlice } from "./orchestrate";
import type { ExchangeRecord, Intent, Json, SlicePreset } from "./types";

type ExchangeListItem = {
  id: string;
  intent: Intent;
  status: ExchangeRecord["status"];
  verdict: ExchangeRecord["verdict"];
  summary: string | null;
  created_at: string;
  completed_at: string | null;
};

type LedgerEvent = {
  id: string;
  exchange_id: string;
  seq: number;
  kind: string;
  prev_hash: string | null;
  hash: string;
  payload: { [key: string]: Json };
  created_at: string;
};

function parseJson<T>(value: T | string): T {
  return typeof value === "string" ? (JSON.parse(value) as T) : value;
}

export const executeSlice = createServerFn({ method: "POST" })
  .validator((input: { preset: SlicePreset; label?: string }) => input)
  .middleware([authMiddleware])
  .handler(async ({ context, data }): Promise<ExchangeRecord> => {
    const intent = buildIntent({
      userId: context.userId,
      label: data.label?.trim() || "participant",
      preset: data.preset,
      access: "ui",
    });
    const record = await runSlice(intent);
    const sql = await getSql();

    await sql`
      insert into cix_exchanges (id, user_id, intent, status, verdict, summary, completed_at)
      values (
        ${record.id},
        ${context.userId},
        ${JSON.stringify(record.intent)}::jsonb,
        ${record.status},
        ${record.verdict},
        ${record.summary},
        ${record.completed_at}
      )
    `;

    for (const ev of record.events) {
      await sql`
        insert into cix_events (id, user_id, exchange_id, seq, kind, prev_hash, hash, payload, created_at)
        values (
          ${ev.id},
          ${context.userId},
          ${record.id},
          ${ev.seq},
          ${ev.kind},
          ${ev.prev_hash},
          ${ev.hash},
          ${JSON.stringify(ev.payload)}::jsonb,
          ${ev.at}
        )
      `;
    }

    for (const evd of record.evidence) {
      await sql`
        insert into cix_evidence (id, user_id, exchange_id, source_kind, source_name, trust, hash, payload)
        values (
          ${evd.id},
          ${context.userId},
          ${record.id},
          ${evd.source.kind},
          ${evd.source.name},
          ${evd.trust},
          ${evd.hash},
          ${JSON.stringify(evd.payload)}::jsonb
        )
      `;
    }

    for (const art of record.artifacts) {
      await sql`
        insert into cix_artifacts (id, user_id, exchange_id, kind, ref, content, hash, status)
        values (
          ${art.id},
          ${context.userId},
          ${record.id},
          ${art.kind},
          ${art.ref},
          ${art.content},
          ${art.hash},
          ${art.status}
        )
      `;
    }

    if (record.grant) {
      const g = record.grant;
      await sql`
        insert into cix_grants (
          id, user_id, exchange_id, decision_id, participant_id, artifact_ref,
          allows, consumed, issued_at, expires_at
        )
        values (
          ${g.id},
          ${context.userId},
          ${record.id},
          ${g.decision_id},
          ${g.participant_id},
          ${g.artifact_ref},
          ${JSON.stringify(g.allows)}::jsonb,
          ${g.consumed},
          ${g.issued_at},
          ${g.expires_at}
        )
      `;
    }

    if (record.reflection) {
      const r = record.reflection;
      await sql`
        insert into cix_reflections (
          id, user_id, exchange_id, inbound_kind, observation, does_not, recommends
        )
        values (
          ${r.id},
          ${context.userId},
          ${record.id},
          ${r.inbound_kind},
          ${r.observation},
          ${r.does_not},
          ${r.recommends}
        )
      `;
    }

    if (record.canonical) {
      const c = record.canonical;
      await sql`
        insert into cix_canonical (
          id, user_id, exchange_id, kind, statement, artifact_ref, grant_id, hash
        )
        values (
          ${c.id},
          ${context.userId},
          ${record.id},
          ${c.kind},
          ${c.statement},
          ${c.artifact_ref},
          ${c.grant_id},
          ${c.hash}
        )
      `;
    }

    return record;
  });

export const listExchanges = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<ExchangeListItem[]> => {
    const sql = await getSql();
    const rows = await sql<{
      id: string;
      intent: Intent | string;
      status: ExchangeRecord["status"];
      verdict: ExchangeRecord["verdict"];
      summary: string | null;
      created_at: string;
      completed_at: string | null;
    }>`
      select id, intent, status, verdict, summary, created_at, completed_at
      from cix_exchanges
      where user_id = ${context.userId}
      order by created_at desc
      limit 40
    `;
    return rows.map((row) => ({
      id: row.id,
      intent: parseJson(row.intent),
      status: row.status,
      verdict: row.verdict,
      summary: row.summary,
      created_at: row.created_at,
      completed_at: row.completed_at,
    }));
  });

export const listLedger = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<LedgerEvent[]> => {
    const sql = await getSql();
    const rows = await sql<{
      id: string;
      exchange_id: string;
      seq: number;
      kind: string;
      prev_hash: string | null;
      hash: string;
      payload: { [key: string]: Json } | string;
      created_at: string;
    }>`
      select id, exchange_id, seq, kind, prev_hash, hash, payload, created_at
      from cix_events
      where user_id = ${context.userId}
      order by created_at desc, seq desc
      limit 80
    `;
    return rows.map((row) => ({
      id: row.id,
      exchange_id: row.exchange_id,
      seq: row.seq,
      kind: row.kind,
      prev_hash: row.prev_hash,
      hash: row.hash,
      payload: parseJson(row.payload),
      created_at: row.created_at,
    }));
  });

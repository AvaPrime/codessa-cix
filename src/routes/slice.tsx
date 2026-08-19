import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SNAPSHOT_FILES, VIOLATION } from "@/lib/cix/snapshot";
import { executeSlice } from "@/lib/cix/server";
import type { ExchangeRecord, SlicePreset, Stage } from "@/lib/cix/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/slice")({ component: SlicePage });

function SlicePage() {
  const { user, isPending } = useCurrentUserState();
  const [preset, setPreset] = useState<SlicePreset>("lawful");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<ExchangeRecord | null>(null);
  const [visible, setVisible] = useState(0);

  useEffect(() => {
    if (!record) return;
    setVisible(0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(record.stages.length);
      return;
    }
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setVisible(i);
      if (i >= record.stages.length) window.clearInterval(id);
    }, 220);
    return () => window.clearInterval(id);
  }, [record]);

  if (isPending) {
    return <div className="h-40 animate-pulse rounded-xl bg-surface" />;
  }

  const label = user?.displayName ?? "participant";

  async function run() {
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const next = await executeSlice({
        data: { preset, label },
      });
      setRecord(next);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Exchange failed";
      if (message === "Unauthorized") {
        setError("Identity required.");
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Vertical slice
      </p>
      <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
        Prove the architecture
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
        Admit is not a write. A grant authorizes the projection. The substrate
        emits back. CRGF reflects. MCGL commits knowledge. The exchange seals.
        Source does not move.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <PresetCard
          active={preset === "lawful"}
          onSelect={() => setPreset("lawful")}
          kicker="Lawful"
          title="Review, grant, reflect"
          copy="Admit → grant → issue.create → inbound → CRGF → knowledge commit → seal. Source unchanged."
        />
        <PresetCard
          active={preset === "unlawful"}
          onSelect={() => setPreset("unlawful")}
          kicker="Unlawful"
          title="Write without a grant"
          copy="repository.commit with nothing to present. MCGL rejects. No projection. No commit."
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {user ? (
          <Button type="button" onClick={() => void run()} disabled={busy}>
            {busy ? "Exchanging…" : "Execute slice"}
          </Button>
        ) : (
          <Button asChild>
            <Link to="/login">Sign in to execute</Link>
          </Button>
        )}
        {record ? (
          <Link
            to="/ledger"
            className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-fg"
          >
            Open ledger
          </Link>
        ) : null}
      </div>
      {!user ? (
        <p className="mt-3 text-sm text-muted">
          Contracts are public. Execution requires a participant identity so
          CIX never records a model as the requester of record.
        </p>
      ) : null}
      {error ? <p className="mt-3 text-sm text-reject">{error}</p> : null}

      {!record ? <SnapshotPreview /> : null}
      {record ? <Replay record={record} visible={visible} /> : null}
    </main>
  );
}

function PresetCard({
  active,
  onSelect,
  kicker,
  title,
  copy,
}: {
  active: boolean;
  onSelect: () => void;
  kicker: string;
  title: string;
  copy: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "rounded-xl border p-5 text-left transition-colors duration-150",
        active ? "border-line-strong bg-surface" : "border-line bg-transparent hover:bg-surface",
      )}
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
        {kicker}
      </p>
      <p className="mt-2 font-display text-2xl">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{copy}</p>
    </button>
  );
}

function SnapshotPreview() {
  return (
    <section className="mt-12">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Frozen artifact
      </p>
      <h2 className="mt-2 font-display text-2xl">codessa/kernel@7f3a1c2e</h2>
      <p className="mt-2 text-sm text-muted">
        {VIOLATION.path} calls {VIOLATION.symbol}. {VIOLATION.rule}
      </p>
      <div className="mt-5 overflow-hidden rounded-xl border border-line">
        {SNAPSHOT_FILES.map((file) => (
          <details
            key={file.path}
            className="border-b border-line last:border-b-0"
            open={file.path === VIOLATION.path}
          >
            <summary className="cursor-pointer bg-surface px-4 py-3 font-mono text-[12px]">
              {file.path}
              {file.note ? (
                <span className="ml-3 text-subtle">{file.note}</span>
              ) : null}
            </summary>
            <pre className="overflow-x-auto bg-bg px-4 py-4 font-mono text-[12px] leading-relaxed text-muted">
              {file.content}
            </pre>
          </details>
        ))}
      </div>
    </section>
  );
}

function Replay({ record, visible }: { record: ExchangeRecord; visible: number }) {
  const shown = record.stages.slice(0, visible);
  const done = visible >= record.stages.length;
  const verdictTone =
    record.verdict === "admit"
      ? "text-admit"
      : record.verdict === "reject"
        ? "text-reject"
        : "text-defer";

  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Exchange {record.id}
          </p>
          <h2 className={cn("mt-2 font-display text-3xl", done && verdictTone)}>
            {done
              ? record.status === "sealed"
                ? record.canonical
                  ? "Sealed · knowledge committed"
                  : "Sealed"
                : "Rejected"
              : "In the pipe"}
          </h2>
        </div>
        {done ? (
          <p className="max-w-md text-right text-sm text-muted">{record.summary}</p>
        ) : null}
      </div>

      <ol className="mt-8">
        {shown.map((stage) => (
          <StageRow key={stage.id} stage={stage} />
        ))}
      </ol>

      {done && record.proposal ? <ProposalPanel record={record} /> : null}
      {done && record.decision ? <DecisionPanel record={record} /> : null}
      {done && record.grant ? <GrantPanel record={record} /> : null}
      {done && record.reflection ? <ReflectionPanel record={record} /> : null}
      {done && record.canonical ? <CanonicalPanel record={record} /> : null}
      {done && record.artifacts.length > 0 ? (
        <ArtifactPanel record={record} />
      ) : null}
    </section>
  );
}

function StageRow({ stage }: { stage: Stage }) {
  const tone =
    stage.status === "rejected"
      ? "text-reject"
      : stage.status === "skipped"
        ? "text-subtle"
        : "text-fg";
  return (
    <li className="grid grid-cols-[4.5rem_1fr] gap-4 border-l border-line py-3 pl-5">
      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle">
        {stage.layer}
      </span>
      <div>
        <p className={cn("font-display text-xl leading-none", tone)}>{stage.title}</p>
        <p className="mt-1.5 text-sm text-muted">{stage.summary}</p>
      </div>
    </li>
  );
}

function ProposalPanel({ record }: { record: ExchangeRecord }) {
  const p = record.proposal;
  if (!p) return null;
  return (
    <article className="mt-10 rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Proposal · {p.producer.name}
      </p>
      <p className="mt-2 font-mono text-[11px] text-subtle">
        authority_claim: {p.authority_claim}
      </p>
      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-fg">
        {p.findings.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-muted">{p.correction}</p>
    </article>
  );
}

function DecisionPanel({ record }: { record: ExchangeRecord }) {
  const d = record.decision;
  return (
    <article className="mt-4 rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Decision · {d.authority}
      </p>
      <p
        className={cn(
          "mt-2 font-display text-3xl",
          d.verdict === "admit" ? "text-admit" : "text-reject",
        )}
      >
        {d.verdict}
      </p>
      <p className="mt-2 font-mono text-[12px] text-fg">{d.rule}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">{d.reason}</p>
    </article>
  );
}

function GrantPanel({ record }: { record: ExchangeRecord }) {
  const g = record.grant;
  if (!g) return null;
  return (
    <article className="mt-4 rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Grant · {g.consumed ? "spent" : "live"}
      </p>
      <p className="mt-2 font-display text-2xl">{g.id}</p>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
            Allows
          </dt>
          <dd className="mt-1 font-mono text-[12px] text-fg">{g.allows.join(", ")}</dd>
        </div>
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">
            Artifact
          </dt>
          <dd className="mt-1 font-mono text-[12px] text-fg">{g.artifact_ref}</dd>
        </div>
      </dl>
      <p className="mt-4 text-sm text-muted">
        Not in scope: repository.commit. An admitted review is not a merge.
      </p>
    </article>
  );
}

function ReflectionPanel({ record }: { record: ExchangeRecord }) {
  const r = record.reflection;
  if (!r) return null;
  return (
    <article className="mt-4 rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        CRGF · {r.recommends}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-fg">{r.observation}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">Must not: {r.does_not}</p>
    </article>
  );
}

function CanonicalPanel({ record }: { record: ExchangeRecord }) {
  const c = record.canonical;
  if (!c) return null;
  return (
    <article className="mt-4 rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-admit">
        Canonical · {c.kind}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-fg">{c.statement}</p>
      <p className="mt-4 font-mono text-[10px] text-subtle">hash {c.hash.slice(0, 24)}</p>
    </article>
  );
}

function ArtifactPanel({ record }: { record: ExchangeRecord }) {
  const art = record.artifacts[0];
  const events = useMemo(
    () => record.events.map((e) => `${e.seq.toString().padStart(2, "0")}  ${e.kind}`),
    [record.events],
  );
  return (
    <article className="mt-4 rounded-xl border border-line bg-surface p-5 sm:p-7">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Artifact · {art.status}
      </p>
      <p className="mt-2 font-display text-2xl">{art.ref}</p>
      <pre className="mt-4 max-h-56 overflow-auto whitespace-pre-wrap font-mono text-[12px] leading-relaxed text-muted">
        {art.content}
      </pre>
      <p className="mt-4 font-mono text-[10px] text-subtle">hash {art.hash.slice(0, 24)}</p>
      <div className="mt-6 border-t border-line pt-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
          Sealed events
        </p>
        <pre className="mt-3 font-mono text-[12px] leading-relaxed text-muted">
          {events.join("\n")}
        </pre>
      </div>
    </article>
  );
}

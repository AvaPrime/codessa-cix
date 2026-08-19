import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { listExchanges, listLedger } from "@/lib/cix/server";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ledger")({ component: LedgerPage });

type ExchangeListItem = Awaited<ReturnType<typeof listExchanges>>[number];
type LedgerItem = Awaited<ReturnType<typeof listLedger>>[number];

function LedgerPage() {
  const { user, isPending } = useCurrentUserState();
  const [exchanges, setExchanges] = useState<ExchangeListItem[] | null>(null);
  const [events, setEvents] = useState<LedgerItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    Promise.all([listExchanges(), listLedger()])
      .then(([ex, ev]) => {
        if (cancelled) return;
        setExchanges(ex);
        setEvents(ev);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : "Ledger unavailable";
        setError(message);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (isPending) return <div className="h-40 animate-pulse rounded-xl bg-surface" />;
  if (!user) {
    return (
      <main>
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          Append-only
        </p>
        <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
          Execution ledger
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Events are never updated. Correction is a new event. Hash chains bind
          each exchange to its prior state. Sign in to read the ledger for your
          participant identity.
        </p>
        <p className="mt-8">
          <Link
            to="/login"
            className="font-mono text-[11px] uppercase tracking-[0.16em] text-fg underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </main>
    );
  }

  return (
    <main>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Append-only
      </p>
      <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
        Execution ledger
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
        Events are never updated. Correction is a new event. Hash chains bind
        each exchange to its prior state.
      </p>
      {error ? <p className="mt-4 text-sm text-reject">{error}</p> : null}

      <section className="mt-10">
        <h2 className="font-display text-2xl">Exchanges</h2>
        {!exchanges ? (
          <div className="mt-4 h-24 animate-pulse rounded-xl bg-surface" />
        ) : exchanges.length === 0 ? (
          <p className="mt-4 text-sm text-muted">
            No exchanges yet.{" "}
            <Link to="/slice" className="text-fg underline-offset-4 hover:underline">
              Run the vertical slice
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-xl border border-line">
            {exchanges.map((ex) => (
              <li
                key={ex.id}
                className="grid gap-1 border-b border-line bg-surface px-4 py-4 last:border-b-0 sm:grid-cols-[8rem_1fr_auto] sm:items-baseline sm:gap-6"
              >
                <p
                  className={cn(
                    "font-mono text-[11px] uppercase tracking-[0.16em]",
                    ex.status === "sealed" ? "text-admit" : "text-reject",
                  )}
                >
                  {ex.status}
                </p>
                <div>
                  <p className="font-mono text-[12px] text-fg">
                    {ex.intent.capability}
                  </p>
                  <p className="mt-1 text-sm text-muted">{ex.summary}</p>
                </div>
                <p className="font-mono text-[11px] tabular-nums text-subtle">
                  {formatWhen(ex.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl">Events</h2>
        {!events ? (
          <div className="mt-4 h-24 animate-pulse rounded-xl bg-surface" />
        ) : events.length === 0 ? (
          <p className="mt-4 text-sm text-muted">The ledger is empty.</p>
        ) : (
          <ul className="mt-4 overflow-hidden rounded-xl border border-line">
            {events.map((ev) => (
              <li
                key={ev.id}
                className="grid gap-1 border-b border-line bg-surface px-4 py-3 last:border-b-0 sm:grid-cols-[3rem_1fr_10rem] sm:items-baseline"
              >
                <p className="font-mono text-[11px] tabular-nums text-subtle">
                  {String(ev.seq).padStart(2, "0")}
                </p>
                <div>
                  <p className="font-mono text-[12px] text-fg">{ev.kind}</p>
                  <p className="mt-0.5 font-mono text-[10px] text-subtle">
                    {ev.hash.slice(0, 16)}
                    {ev.prev_hash ? ` ← ${ev.prev_hash.slice(0, 8)}` : " · genesis"}
                  </p>
                </div>
                <p className="font-mono text-[11px] tabular-nums text-subtle sm:text-right">
                  {formatWhen(ev.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function formatWhen(value: string) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

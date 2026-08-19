import { createFileRoute } from "@tanstack/react-router";
import { CONTRACTS } from "@/lib/cix/contracts";

export const Route = createFileRoute("/contracts")({ component: ContractsPage });

function ContractsPage() {
  return (
    <main>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Canonical layer
      </p>
      <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
        Frozen contracts
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
        Defined before any adapter. These are not documentation of the code.
        The code is documentation of these.
      </p>
      <div className="mt-10 space-y-6">
        {CONTRACTS.map((c) => (
          <article
            key={c.id}
            id={c.id}
            className="rounded-xl border border-line bg-surface p-5 sm:p-7"
          >
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                {c.id}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-admit">
                {c.status}
              </p>
            </div>
            <h2 className="mt-3 font-display text-3xl">{c.title}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
              {c.statement}
            </p>
            <dl className="mt-6 divide-y divide-line border-t border-line">
              {c.fields.map((f) => (
                <div
                  key={f.name}
                  className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-6"
                >
                  <dt className="font-mono text-[12px] text-fg">{f.name}</dt>
                  <dd className="text-sm text-muted">{f.meaning}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 border-t border-line pt-4 font-mono text-[12px] leading-relaxed text-fg">
              {c.invariant}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}

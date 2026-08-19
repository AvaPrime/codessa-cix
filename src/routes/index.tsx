import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AUTHORITY, FROZEN_LAW } from "@/lib/cix/authority";
import { LAWFUL_PIPE, LIFECYCLE } from "@/lib/cix/contracts";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const [open, setOpen] = useState<string>("mcgl");
  const rule = AUTHORITY.find((a) => a.id === open) ?? AUTHORITY[2];

  return (
    <main>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Codessa Interoperability Exchange
      </p>
      <h1 className="mt-4 max-w-3xl font-display text-[2.75rem] leading-[0.95] tracking-tight sm:text-6xl">
        Heterogeneous systems exchange intents. Authority stays in the kernel.
      </h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
        CIX is not a plugin that lets ChatGPT talk to Grok. It is the boundary
        fabric around Codessa. Models are participants. MCP is plumbing. MCGL
        decides canonical state.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild>
          <Link to="/slice">Run the vertical slice</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link to="/contracts">Read the frozen contracts</Link>
        </Button>
      </div>

      <section className="mt-16 border-t border-line pt-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          Lawful pipe
        </p>
        <ol className="mt-6">
          {LAWFUL_PIPE.map((layer, i) => (
            <li
              key={layer.id}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-l border-line py-3 pl-5 first:pt-0 last:pb-0"
            >
              <span className="font-mono text-xs tabular-nums text-subtle">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="font-display text-xl leading-none">{layer.title}</p>
                <p className="mt-1.5 text-sm text-muted">{layer.note}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            Authority boundary
          </p>
          <div className="mt-5 flex flex-col gap-1">
            {AUTHORITY.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOpen(item.id)}
                className={cn(
                  "rounded-md px-3 py-2.5 text-left transition-colors duration-150",
                  open === item.id ? "bg-raised text-fg" : "text-muted hover:text-fg",
                )}
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.14em]">
                  {item.id}
                </span>
                <span className="mt-0.5 block font-display text-lg leading-none">
                  {item.title.split("—")[0].trim()}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-5 sm:p-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
            {rule.id}
          </p>
          <h2 className="mt-3 font-display text-3xl leading-tight">{rule.title}</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted">{rule.mandate}</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-admit">
                May
              </p>
              <ul className="mt-2 space-y-2 text-sm leading-snug text-fg">
                {rule.may.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-reject">
                Must not
              </p>
              <ul className="mt-2 space-y-2 text-sm leading-snug text-fg">
                {rule.must_not.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-16 rounded-xl border border-line bg-surface px-5 py-8 sm:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          Frozen law
        </p>
        <ul className="mt-6 space-y-3">
          {FROZEN_LAW.map((line) => (
            <li key={line} className="font-display text-2xl leading-snug sm:text-3xl">
              {line}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16 border-t border-line pt-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
          Lifecycle
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
          {LIFECYCLE.map((step, i) => (
            <span key={step} className="flex items-baseline gap-3">
              <span className="font-mono text-[10px] tabular-nums text-subtle">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-display text-2xl">{step}</span>
            </span>
          ))}
        </div>
        <p className="mt-8 max-w-xl text-sm leading-relaxed text-muted">
          The slice is closed: admit, grant, granted write, projection, inbound
          event, CRGF, then — only then — a knowledge commit. Sealed is not
          committed. GitHub never writes the kernel.
        </p>
      </section>
    </main>
  );
}

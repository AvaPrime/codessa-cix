import { createFileRoute } from "@tanstack/react-router";
import {
  CAPABILITIES,
  CAPABILITY_GROUPS,
  MCP_SURFACE,
} from "@/lib/cix/capabilities";

export const Route = createFileRoute("/capabilities")({
  component: CapabilitiesPage,
});

function CapabilitiesPage() {
  return (
    <main>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Registry
      </p>
      <h1 className="mt-3 font-display text-4xl leading-none sm:text-5xl">
        Capabilities
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
        Everything speaks through one model. GitHub is not an AI provider.
        Notion is not authority. A model is not a capability. Adapters are
        replaceable. These names are not.
      </p>

      <section className="mt-10 rounded-xl border border-line bg-surface p-5 sm:p-7">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          MCP surface
        </p>
        <p className="mt-2 text-sm text-muted">
          What ChatGPT, Claude, or an IDE would see. Not ask_grok. Not ask_gemini.
        </p>
        <ul className="mt-5 divide-y divide-line border-t border-line">
          {MCP_SURFACE.map((tool) => (
            <li key={tool.name} className="py-3">
              <p className="font-mono text-[13px] text-fg">{tool.name}</p>
              <p className="mt-1 text-sm text-muted">{tool.meaning}</p>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 space-y-10">
        {CAPABILITY_GROUPS.map((group) => {
          const items = CAPABILITIES.filter((c) => c.group === group.id);
          return (
            <section key={group.id}>
              <div className="mb-4">
                <h2 className="font-display text-3xl">{group.title}</h2>
                <p className="mt-1 text-sm text-muted">{group.role}</p>
              </div>
              <div className="overflow-hidden rounded-xl border border-line">
                {items.map((cap) => (
                  <div
                    key={cap.id}
                    className="grid gap-2 border-b border-line bg-surface px-4 py-4 last:border-b-0 sm:grid-cols-[13rem_1fr_7rem] sm:items-baseline sm:gap-6 sm:px-5"
                  >
                    <div>
                      <p className="font-mono text-[12px] text-fg">{cap.id}</p>
                      <p className="mt-0.5 text-xs text-subtle">{cap.kind}</p>
                    </div>
                    <p className="text-sm leading-relaxed text-muted">
                      {cap.description}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-subtle sm:text-right">
                      {cap.requires_decision
                        ? "Needs admit"
                        : cap.writes
                          ? "Write"
                          : "Read"}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

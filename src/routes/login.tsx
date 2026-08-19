import { createFileRoute, Link } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="mx-auto max-w-md py-10">
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-muted">
        Participant
      </p>
      <h1 className="mt-3 font-display text-4xl leading-none">Sign in to execute</h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Contracts are public. Running a slice requires an authorized identity.
        CIX records the participant, not the model that happens to be speaking.
      </p>
      <div className="mt-8 space-y-3">
        {authEnabled ? (
          GROK_PROVIDERS.map((p) => (
            <Button
              key={p.providerId}
              type="button"
              variant="ghost"
              className="w-full"
              onClick={() => signIn(p.providerId, { callbackURL: "/slice" })}
            >
              Continue with {p.label}
            </Button>
          ))
        ) : (
          <p className="text-sm text-muted">Sign-in is disabled.</p>
        )}
      </div>
      <p className="mt-8 text-center">
        <Link to="/" className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-fg">
          Return to the exchange
        </Link>
      </p>
    </main>
  );
}

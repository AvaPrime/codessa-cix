import { Link } from "@tanstack/react-router";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export function AuthSlot() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) {
    return <div className="h-8 w-24 animate-pulse rounded-sm bg-raised" />;
  }
  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex h-9 items-center px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted hover:text-fg"
      >
        Sign in
      </Link>
    );
  }
  return <UserButton />;
}

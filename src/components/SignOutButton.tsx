import { signOutAction } from "@/app/actions/auth";

export function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="rounded-lg border border-border bg-surface px-3 py-2 text-sm transition hover:bg-surface-muted"
      >
        Sign out
      </button>
    </form>
  );
}

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { authClient, authEnabled } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result =
        mode === "sign-up"
          ? await authClient.signUp.email({
              name: name.trim() || email.trim(),
              email: email.trim(),
              password,
            })
          : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(result.error.message ?? "Sign-in failed. Check email and password.");
        return;
      }
      await navigate({ to: "/discovery" });
    } catch {
      setError("Sign-in failed. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6 pb-20">
      <header>
        <Badge>Account</Badge>
        <h1 className="mt-3 font-display text-3xl leading-tight tracking-tight">
          {mode === "sign-up" ? "Create your account" : "Sign in"}
        </h1>
        <p className="mt-3 text-sm leading-normal text-muted">
          Your discovery sets and motion scans are stored in NextLaw607&apos;s durable
          database, scoped to your account only. Sign in to reach them. NextLaw607 is
          a research and drafting aid, not a lawyer and not legal advice; verify every
          citation before relying on it. Do not upload material you are not authorized
          to share with this service.
        </p>
      </header>

      {!authEnabled ? (
        <p className="rounded-xl border border-border bg-surface p-5 text-sm text-muted">
          Sign-in is disabled on this deployment (dev mode). Discovery data is not in a
          private account vault here.
        </p>
      ) : !isPending && user && !user.isDevFallback ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-5">
          <p className="text-sm text-muted">
            Signed in as <strong className="text-fg">{user.primaryEmail ?? user.displayName}</strong>.
          </p>
          <Button type="button" onClick={() => void navigate({ to: "/discovery" })}>
            Go to discovery
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={async () => {
              await authClient.signOut();
              window.location.reload();
            }}
          >
            Sign out
          </Button>
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5"
        >
          {mode === "sign-up" && (
            <div className="flex flex-col gap-1">
              <Label htmlFor="login-name">Name</Label>
              <Input
                id="login-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </div>
          )}
          <div className="flex flex-col gap-1">
            <Label htmlFor="login-email">Email</Label>
            <Input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="flex flex-col gap-1">
            <Label htmlFor="login-password">Password</Label>
            <Input
              id="login-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
            />
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy}>
            {busy ? "Working…" : mode === "sign-up" ? "Create account" : "Sign in"}
          </Button>
          <button
            type="button"
            className="text-sm text-muted underline"
            onClick={() => {
              setMode(mode === "sign-up" ? "sign-in" : "sign-up");
              setError(null);
            }}
          >
            {mode === "sign-up"
              ? "Already have an account? Sign in"
              : "No account yet? Create one"}
          </button>
        </form>
      )}
    </div>
  );
}

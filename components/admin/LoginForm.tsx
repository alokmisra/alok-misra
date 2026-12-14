"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState(loginAction, { error: null });

  return (
    <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {state.error && <div className="admin-notice admin-notice--error" style={{ marginBottom: 0 }}>{state.error}</div>}
      <div className="admin-field">
        <label htmlFor="password" className="admin-label">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          className="admin-input"
          autoComplete="current-password"
          autoFocus
          required
        />
      </div>
      <button type="submit" className="admin-btn" disabled={pending} style={{ width: "100%", padding: "12px" }}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

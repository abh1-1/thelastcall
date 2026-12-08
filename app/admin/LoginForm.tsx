"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Could not sign in.");
        setBusy(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Couldn't reach the server. Try again.");
      setBusy(false);
    }
  }

  return (
    <div className="container-x max-w-md py-16">
      <p className="kicker">Organizer</p>
      <h1 className="display mt-3 text-5xl leading-[0.9]">
        Bookings <span className="text-acid">desk</span>
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-ash">
        Sign in to see every order, verify UPI payments and manage the door list.
      </p>

      <form onSubmit={submit} className="card mt-6 p-5">
        <label htmlFor="admin-password" className="text-[10px] uppercase tracking-[0.18em] text-ash">
          Organizer password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          className="field mt-2"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-[12px] text-red-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || password.length === 0}
          className="btn btn-acid mt-4 w-full !py-3 !text-[11px] disabled:opacity-50"
        >
          {busy ? "Checking…" : "Open bookings"}
        </button>
      </form>
    </div>
  );
}

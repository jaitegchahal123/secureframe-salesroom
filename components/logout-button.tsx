"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok)
        throw new Error("Unable to sign out. Please try again.");
      router.replace("/login");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign out.");
      setPending(false);
    }
  }
  return (
    <span className="logout-wrap">
      <button
        className={`btn ${compact ? "btn-icon" : "btn-ghost"}`}
        onClick={logout}
        disabled={pending}
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut size={15} />
        {!compact && (pending ? "Signing out…" : "Sign out")}
      </button>
      {error && (
        <span role="alert" className="field-error">
          {error}
        </span>
      )}
    </span>
  );
}

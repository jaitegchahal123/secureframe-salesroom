"use client";
import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
export function LoginForm() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          password: data.get("password"),
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to sign in.");
      window.location.assign(result.redirect);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect. Please try again.",
      );
      setPending(false);
    }
  }
  return (
    <form onSubmit={submit} className="login-form">
      <label htmlFor="email">Work email</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        placeholder="you@company.com"
        required
        disabled={pending}
      />
      <label htmlFor="password">Password</label>
      <div className="password-input">
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          disabled={pending}
        />
        <button
          type="button"
          className="btn btn-icon"
          aria-label={showPassword ? "Hide password" : "Show password"}
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && (
        <div className="notice notice-error" role="alert">
          {error}
        </div>
      )}
      <button className="btn btn-primary login-submit" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle size={17} className="spin" />
            Signing in…
          </>
        ) : (
          <>
            Sign in <ArrowRight size={17} />
          </>
        )}
      </button>
      <p className="login-secure">
        <ShieldCheck size={15} /> Secure access for your account team
      </p>
    </form>
  );
}

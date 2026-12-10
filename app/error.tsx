"use client";
import Link from "next/link";
import { AlertCircle } from "lucide-react";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="state-page">
      <AlertCircle size={32} />
      <h1>We couldn’t load your workspace.</h1>
      <p>
        Check that the CRM server is running at localhost:8080, then try again.
        Your saved room configuration is safe.
      </p>
      <div className="button-row">
        <button className="btn btn-primary" onClick={reset}>
          Try again
        </button>
        <Link href="/login" className="btn">
          Back to sign in
        </Link>
      </div>
    </main>
  );
}

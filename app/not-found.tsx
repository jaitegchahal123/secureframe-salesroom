import Link from "next/link";
export default function NotFound() {
  return (
    <main className="state-page">
      <h1>This page isn’t available.</h1>
      <p>It may have moved, or you may not have access.</p>
      <Link className="btn btn-primary" href="/">
        Return to your workspace
      </Link>
    </main>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { pageSession } from "@/lib/auth";
import { loadBuyerRoom } from "@/lib/rooms";
import { AppError } from "@/lib/errors";
import { BuyerPortal } from "@/components/buyer/portal";
export default async function PreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ accountId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const session = await pageSession("rep");
  const { accountId } = await params;
  const requestedSection = (await searchParams).section;
  const section =
    requestedSection === "team" || requestedSection === "next"
      ? requestedSection
      : "resources";
  const data = await loadBuyerRoom(session, accountId).catch((error) => {
    if (error instanceof AppError && error.status === 400) notFound();
    if (error instanceof AppError && error.status === 404) return null;
    throw error;
  });
  if (!data)
    return (
      <main className="state-page">
        <h1>Save your room to preview it.</h1>
        <p>Head back to the builder and save your configuration first.</p>
        <Link className="btn btn-primary" href={`/seller?account=${accountId}`}>
          Back to room builder
        </Link>
      </main>
    );
  return (
    <BuyerPortal {...data} viewer={session.user} preview section={section} />
  );
}

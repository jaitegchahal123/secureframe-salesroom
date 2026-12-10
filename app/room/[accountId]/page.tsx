import { notFound, redirect } from "next/navigation";
import { pageSession } from "@/lib/auth";
import { loadBuyerRoom } from "@/lib/rooms";
import { AppError } from "@/lib/errors";
import { BuyerPortal } from "@/components/buyer/portal";
import { RoomUnavailable } from "@/components/buyer/unavailable";
export default async function RoomPage({
  params,
  searchParams,
}: {
  params: Promise<{ accountId: string }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const session = await pageSession();
  const { accountId } = await params;
  const requestedSection = (await searchParams).section;
  const section =
    requestedSection === "team" || requestedSection === "next"
      ? requestedSection
      : "resources";
  if (session.user.role === "rep") redirect(`/seller/preview/${accountId}`);
  if (session.user.account_id !== accountId) notFound();
  const data = await loadBuyerRoom(session, accountId).catch((error) => {
    if (error instanceof AppError && error.status === 404) return null;
    throw error;
  });
  return data ? (
    <BuyerPortal {...data} viewer={session.user} section={section} />
  ) : (
    <RoomUnavailable />
  );
}

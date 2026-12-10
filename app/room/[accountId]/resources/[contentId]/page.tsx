import { notFound } from "next/navigation";
import { pageSession } from "@/lib/auth";
import { loadBuyerRoom } from "@/lib/rooms";
import { AppError } from "@/lib/errors";
import { BuyerPortal } from "@/components/buyer/portal";
export default async function ResourcePage({
  params,
}: {
  params: Promise<{ accountId: string; contentId: string }>;
}) {
  const session = await pageSession("buyer");
  const { accountId, contentId } = await params;
  if (session.user.account_id !== accountId) notFound();
  const data = await loadBuyerRoom(session, accountId).catch((error) => {
    if (error instanceof AppError && [400, 403, 404].includes(error.status))
      notFound();
    throw error;
  });
  const activeResource = data.resources.find((item) => item.id === contentId);
  if (!activeResource) notFound();
  return (
    <BuyerPortal
      {...data}
      viewer={session.user}
      activeResource={activeResource}
    />
  );
}

import { notFound } from "next/navigation";
import { pageSession } from "@/lib/auth";
import { loadBuyerRoom } from "@/lib/rooms";
import { AppError } from "@/lib/errors";
import { BuyerPortal } from "@/components/buyer/portal";
export default async function PreviewResourcePage({
  params,
}: {
  params: Promise<{ accountId: string; contentId: string }>;
}) {
  const session = await pageSession("rep");
  const { accountId, contentId } = await params;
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
      preview
      activeResource={activeResource}
    />
  );
}

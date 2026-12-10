import { pageSession } from "@/lib/auth";
import { crm } from "@/lib/crm";
import { getRoom } from "@/lib/room-store";
import { newRoom } from "@/lib/rooms";
import { validId } from "@/lib/validation";
import { notFound } from "next/navigation";
import { SellerWorkspace } from "@/components/seller/workspace";
import type { ModuleName } from "@/lib/types";

export default async function SellerPage({
  searchParams,
}: {
  searchParams: Promise<{ account?: string; module?: string }>;
}) {
  const { user, token } = await pageSession("rep");
  const query = await searchParams;
  const { accounts } = await crm.accounts(token);
  const accountId = query.account || accounts[0]?.id;
  if (!accountId)
    return (
      <main className="state-page">
        <h1>No CRM accounts yet</h1>
        <p>Add an account to your CRM to start a sales room.</p>
      </main>
    );
  try {
    validId(accountId, "acc");
  } catch {
    notFound();
  }
  const account = accounts.find((item) => item.id === accountId);
  if (!account) notFound();
  const [{ contacts }, { opportunities }, enrichment, { content }, savedRoom] =
    await Promise.all([
      crm.contacts(token, accountId),
      crm.opportunities(token, accountId),
      crm.enrichment(token, accountId),
      crm.content(token),
      getRoom(accountId),
    ]);
  const initialModule: ModuleName = [
    "overview",
    "stakeholders",
    "content",
    "deal",
  ].includes(query.module || "")
    ? (query.module as ModuleName)
    : "overview";
  return (
    <SellerWorkspace
      key={accountId}
      user={user}
      accounts={accounts}
      account={account}
      contacts={contacts}
      opportunities={opportunities}
      enrichment={enrichment}
      content={content}
      initialRoom={savedRoom || newRoom(account, opportunities[0], user)}
      initialModule={initialModule}
    />
  );
}

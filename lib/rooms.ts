import "server-only";
import { crm } from "./crm";
import { getRoom } from "./room-store";
import { assertAccountAccess } from "./validation";
import { AppError } from "./errors";
import type { Session } from "./auth";
import type { Account, CrmUser, Opportunity, Room } from "./types";

export function newRoom(
  account: Account,
  opportunity: Opportunity | undefined,
  user: CrmUser,
): Room {
  return {
    accountId: account.id,
    opportunityId: opportunity?.id || "",
    welcomeMessage: `We're excited to partner with ${account.name}. This is your shared space for the resources, people, and next steps that will help you move forward with confidence.`,
    contentIds: [],
    published: false,
    milestones: [],
    revision: 0,
    updatedAt: "",
    publishedAt: null,
    seller: { id: user.id, name: user.name, email: user.email },
  };
}
export async function accessibleRoom(session: Session, accountId: string) {
  assertAccountAccess(session.user, accountId);
  const room = await getRoom(accountId);
  if (!room || (session.user.role === "buyer" && !room.published))
    throw new AppError(
      "Your sales room isn't available yet. Your account team will share it when it's ready.",
      404,
    );
  return room;
}
export async function loadBuyerRoom(session: Session, accountId: string) {
  const room = await accessibleRoom(session, accountId);
  const [account, { contacts }, { opportunities }, { content }, enrichment] =
    await Promise.all([
      crm.account(session.token, accountId),
      crm.contacts(session.token, accountId),
      crm.opportunities(session.token, accountId),
      crm.content(session.token),
      crm.enrichment(session.token, accountId),
    ]);
  const resources = room.contentIds
    .map((id) => content.find((item) => item.id === id))
    .filter((item) => item !== undefined);
  return {
    room,
    account,
    contacts,
    opportunity:
      opportunities.find((item) => item.id === room.opportunityId) ?? null,
    resources,
    enrichment,
  };
}

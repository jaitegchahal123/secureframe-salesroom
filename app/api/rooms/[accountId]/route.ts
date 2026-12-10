import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { assertSameOrigin, apiError, readJson } from "@/lib/http";
import { validId, validateRoomInput } from "@/lib/validation";
import { accessibleRoom } from "@/lib/rooms";
import { getRoom, saveRoom } from "@/lib/room-store";
import { crm } from "@/lib/crm";
import { AppError } from "@/lib/errors";

type Context = { params: Promise<{ accountId: string }> };
export async function GET(_request: Request, context: Context) {
  try {
    const session = await requireSession();
    const { accountId } = await context.params;
    return NextResponse.json(
      { room: await accessibleRoom(session, accountId) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
export async function PUT(request: Request, context: Context) {
  try {
    assertSameOrigin(request);
    const { user, token } = await requireSession("rep");
    const accountId = validId((await context.params).accountId, "acc");
    const input = validateRoomInput(await readJson(request));
    const [account, { opportunities }, { content }, previous] =
      await Promise.all([
        crm.account(token, accountId),
        crm.opportunities(token, accountId),
        crm.content(token),
        getRoom(accountId),
      ]);
    if (
      account.id !== accountId ||
      !opportunities.some(
        (item) =>
          item.id === input.opportunityId && item.account_id === accountId,
      )
    ) {
      throw new AppError("Choose an opportunity belonging to this account.");
    }
    const contentIds = new Set(content.map((item) => item.id));
    if (input.contentIds.some((id) => !contentIds.has(id)))
      throw new AppError(
        "One of the selected resources is no longer available in the CRM.",
      );
    const now = new Date().toISOString();
    const room = await saveRoom(
      {
        ...input,
        accountId,
        updatedAt: now,
        publishedAt: input.published ? previous?.publishedAt || now : null,
        seller: { id: user.id, name: user.name, email: user.email },
      },
      input.revision,
    );
    return NextResponse.json(
      { room },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}

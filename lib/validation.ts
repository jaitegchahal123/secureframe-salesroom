import { AppError } from "./errors.ts";
import type { CrmUser, RoomInput, Milestone } from "./types.ts";

export function validId(value: string, kind: "acc" | "opp" | "cnt") {
  if (!new RegExp(`^${kind}_[a-zA-Z0-9]{1,48}$`).test(value))
    throw new AppError("Invalid resource identifier.", 400);
  return value;
}
export function assertAccountAccess(user: CrmUser, accountId: string) {
  validId(accountId, "acc");
  if (
    user.role !== "rep" &&
    (user.role !== "buyer" || user.account_id !== accountId)
  ) {
    throw new AppError("You do not have access to this room.", 403);
  }
}
export function validateRoomInput(body: unknown): RoomInput {
  if (!body || typeof body !== "object" || Array.isArray(body))
    throw new AppError("Invalid room configuration.");
  const value = body as Record<string, unknown>;
  if (typeof value.opportunityId !== "string")
    throw new AppError("Choose an opportunity.");
  validId(value.opportunityId, "opp");
  if (
    typeof value.welcomeMessage !== "string" ||
    value.welcomeMessage.trim().length > 600 ||
    !value.welcomeMessage.trim()
  ) {
    throw new AppError("Enter a welcome message between 1 and 600 characters.");
  }
  if (
    !Array.isArray(value.contentIds) ||
    value.contentIds.length > 100 ||
    value.contentIds.some((id) => typeof id !== "string")
  ) {
    throw new AppError("Invalid resource selection.");
  }
  const contentIds = value.contentIds as string[];
  contentIds.forEach((id) => validId(id, "cnt"));
  if (new Set(contentIds).size !== contentIds.length)
    throw new AppError("Each resource can only be selected once.");
  if (typeof value.published !== "boolean")
    throw new AppError("Invalid publication state.");
  if (value.published && contentIds.length === 0)
    throw new AppError("Add at least one resource before publishing.");
  if (!Number.isSafeInteger(value.revision) || (value.revision as number) < 0)
    throw new AppError("Invalid room revision.");
  if (!Array.isArray(value.milestones) || value.milestones.length > 20)
    throw new AppError("Use up to 20 milestones.");
  const milestones: Milestone[] = value.milestones.map((item: unknown) => {
    if (!item || typeof item !== "object")
      throw new AppError("Invalid milestone.");
    const m = item as Record<string, unknown>;
    if (
      typeof m.id !== "string" ||
      !/^[a-zA-Z0-9-]{1,64}$/.test(m.id) ||
      typeof m.title !== "string" ||
      !m.title.trim() ||
      m.title.trim().length > 120 ||
      typeof m.dueDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(m.dueDate) ||
      Number.isNaN(Date.parse(m.dueDate)) ||
      new Date(m.dueDate).toISOString().slice(0, 10) !== m.dueDate ||
      typeof m.completed !== "boolean"
    )
      throw new AppError("Each milestone needs a title and a valid due date.");
    return {
      id: m.id,
      title: m.title.trim(),
      dueDate: m.dueDate,
      completed: m.completed,
    };
  });
  if (new Set(milestones.map((m) => m.id)).size !== milestones.length)
    throw new AppError("Duplicate milestone identifiers.");
  return {
    opportunityId: value.opportunityId,
    welcomeMessage: value.welcomeMessage.trim(),
    contentIds,
    published: value.published,
    milestones,
    revision: value.revision as number,
  };
}

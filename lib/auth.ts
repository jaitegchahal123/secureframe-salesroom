import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { crm } from "./crm";
import { AppError } from "./errors";
import type { CrmUser } from "./types";

export const SESSION_COOKIE = "salesroom_session";
export type Session = { user: CrmUser; token: string };
export const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const user = await crm.me(token);
    if (
      !["rep", "buyer"].includes(user.role) ||
      (user.role === "buyer" && !user.account_id)
    )
      return null;
    return { user, token };
  } catch (error) {
    if (error instanceof AppError && error.status === 401) return null;
    throw error;
  }
});
export async function requireSession(role?: "rep" | "buyer"): Promise<Session> {
  const session = await getSession();
  if (!session) throw new AppError("Please sign in to continue.", 401);
  if (role && session.user.role !== role)
    throw new AppError("This action is only available to sales reps.", 403);
  return session;
}
export async function pageSession(role?: "rep" | "buyer"): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (role && session.user.role !== role)
    redirect(session.user.role === "rep" ? "/seller" : "/room");
  return session;
}

import { redirect } from "next/navigation";
import { pageSession } from "@/lib/auth";
export default async function BuyerHome() {
  const { user } = await pageSession("buyer");
  redirect(`/room/${user.account_id}`);
}

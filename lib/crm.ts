import "server-only";
import { AppError } from "./errors";
import type {
  Account,
  Contact,
  Content,
  CrmUser,
  Enrichment,
  Opportunity,
} from "./types";

export const CRM_URL = (
  process.env.CRM_API_URL || "http://localhost:8080"
).replace(/\/$/, "");

export async function crmFetch<T>(
  path: string,
  token?: string,
  body?: unknown,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${CRM_URL}${path}`, {
      method: body ? "POST" : "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new AppError(
      "The CRM is unavailable. Check that the CRM server is running on port 8080, then try again.",
      503,
    );
  }
  if (!response.ok) {
    const message =
      response.status === 401
        ? "Your session has expired. Please sign in again."
        : response.status === 403
          ? "You do not have access to this account."
          : response.status === 404
            ? "This CRM record could not be found."
            : "The CRM could not complete this request. Please try again.";
    throw new AppError(message, response.status >= 500 ? 502 : response.status);
  }
  try {
    return (await response.json()) as T;
  } catch {
    throw new AppError("The CRM returned an invalid response.", 502);
  }
}
export const crm = {
  login: (email: string, password: string) =>
    crmFetch<{ token: string; user: CrmUser }>("/api/auth/login", undefined, {
      email,
      password,
    }),
  me: (token: string) => crmFetch<CrmUser>("/api/auth/me", token),
  accounts: (token: string) =>
    crmFetch<{ accounts: Account[] }>("/api/accounts", token),
  account: (token: string, id: string) =>
    crmFetch<Account>(`/api/accounts/${id}`, token),
  contacts: (token: string, id: string) =>
    crmFetch<{ contacts: Contact[] }>(`/api/accounts/${id}/contacts`, token),
  opportunities: (token: string, id: string) =>
    crmFetch<{ opportunities: Opportunity[] }>(
      `/api/accounts/${id}/opportunities`,
      token,
    ),
  enrichment: (token: string, id: string) =>
    crmFetch<Enrichment>(`/api/accounts/${id}/enrichment`, token),
  content: (token: string) =>
    crmFetch<{ content: Content[] }>("/api/content", token),
  contentItem: (token: string, id: string) =>
    crmFetch<Content>(`/api/content/${id}`, token),
};

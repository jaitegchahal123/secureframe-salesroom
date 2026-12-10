import { NextResponse } from "next/server";
import { crm } from "@/lib/crm";
import { SESSION_COOKIE } from "@/lib/auth";
import { assertSameOrigin, readJson, apiError } from "@/lib/http";
import { AppError } from "@/lib/errors";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = (await readJson(request)) as {
      email?: unknown;
      password?: unknown;
    };
    if (
      !body ||
      typeof body.email !== "string" ||
      typeof body.password !== "string" ||
      !body.email.trim() ||
      body.email.length > 254 ||
      !body.password ||
      body.password.length > 256
    ) {
      throw new AppError("Enter your email address and password.");
    }
    const { token } = await crm.login(
      body.email.trim().toLowerCase(),
      body.password,
    );
    const user = await crm.me(token);
    if (
      !["rep", "buyer"].includes(user.role) ||
      (user.role === "buyer" && !user.account_id)
    )
      throw new AppError(
        "This account does not have access to a sales room.",
        403,
      );
    const response = NextResponse.json(
      { redirect: user.role === "rep" ? "/seller" : "/room" },
      { headers: { "Cache-Control": "no-store" } },
    );
    response.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure:
        new URL(process.env.APP_URL || "http://localhost:3000").protocol ===
        "https:",
      path: "/",
      maxAge: 60 * 60 * 8,
    });
    return response;
  } catch (error) {
    return apiError(
      error instanceof AppError && error.status === 401
        ? new AppError(
            "That email and password don't match. Please try again.",
            401,
          )
        : error,
    );
  }
}

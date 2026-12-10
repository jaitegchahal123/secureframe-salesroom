import "server-only";
import { NextResponse } from "next/server";
import { AppError } from "./errors";

export function assertSameOrigin(request: Request) {
  const expected = new URL(process.env.APP_URL || "http://localhost:3000")
    .origin;
  if (
    request.headers.get("origin") !== expected ||
    request.headers.get("sec-fetch-site") === "cross-site"
  ) {
    throw new AppError(
      "This request could not be verified. Reload the page and try again.",
      403,
    );
  }
}
export async function readJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new AppError("Expected a JSON request.", 415);
  if (Number(request.headers.get("content-length")) > 32_768)
    throw new AppError("Request is too large.", 413);
  const text = await request.text();
  if (text.length > 32_768) throw new AppError("Request is too large.", 413);
  try {
    return JSON.parse(text);
  } catch {
    throw new AppError("Invalid JSON request.");
  }
}
export function apiError(error: unknown) {
  return NextResponse.json(
    {
      error:
        error instanceof AppError
          ? error.message
          : "Unable to complete this request. Please try again.",
    },
    {
      status: error instanceof AppError ? error.status : 500,
      headers: { "Cache-Control": "no-store" },
    },
  );
}

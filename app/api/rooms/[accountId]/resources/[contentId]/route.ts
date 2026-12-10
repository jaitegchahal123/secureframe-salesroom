import { requireSession } from "@/lib/auth";
import { accessibleRoom } from "@/lib/rooms";
import { crm, CRM_URL } from "@/lib/crm";
import { validId } from "@/lib/validation";
import { apiError } from "@/lib/http";
import { AppError } from "@/lib/errors";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ accountId: string; contentId: string }> },
) {
  try {
    const session = await requireSession();
    const { accountId, contentId } = await params;
    validId(contentId, "cnt");
    const room = await accessibleRoom(session, accountId);
    if (!room.contentIds.includes(contentId))
      throw new AppError("This resource is not shared in your room.", 404);
    const content = await crm.contentItem(session.token, contentId);
    if (content.type === "video")
      throw new AppError("This resource is a video.", 400);
    const url = new URL(content.url);
    if (!/^\/static\/docs\/[a-zA-Z0-9_-]+\.pdf$/.test(url.pathname))
      throw new AppError("Unsupported document URL.", 400);
    const response = await fetch(`${CRM_URL}${url.pathname}`, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok)
      throw new AppError(
        "The document is temporarily unavailable. Please try again.",
        502,
      );
    const data = await response.arrayBuffer();
    if (
      data.byteLength > 10_000_000 ||
      Buffer.from(data).subarray(0, 5).toString() !== "%PDF-"
    )
      throw new AppError("The CRM did not return a valid PDF.", 502);
    return new Response(data, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${url.pathname.split("/").pop()}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "SAMEORIGIN",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}

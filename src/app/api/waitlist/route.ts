import { NextResponse, type NextRequest } from "next/server";
import { joinWaitlist } from "@/actions/waitlist";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    let body: unknown;
    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      body = await req.json();
    } else if (contentType.includes("multipart/form-data") || contentType.includes("application/x-www-form-urlencoded")) {
      const form = await req.formData();
      body = Object.fromEntries(form.entries());
    } else {
      body = {};
    }
    // Always returns ok:true regardless of result (per signup-guard contract).
    const result = await joinWaitlist(body);
    return NextResponse.json(result);
  } catch (e) {
    // Even on unexpected error, never leak details to the public endpoint.
    console.warn("[api/waitlist] error", e);
    return handleApiError(e);
  }
}

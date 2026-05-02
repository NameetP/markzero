// Standard API error wrapper.

import { NextResponse } from "next/server";
import { z } from "zod";

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, message: string, code = "error") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof ApiError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.status }
    );
  }
  if (err instanceof z.ZodError) {
    return NextResponse.json(
      { error: "Invalid input", details: err.flatten() },
      { status: 400 }
    );
  }
  console.error("[api]", err);
  const message =
    err instanceof Error ? err.message : "Internal server error";
  return NextResponse.json(
    { error: message, code: "internal" },
    { status: 500 }
  );
}

import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiError, handleApiError } from "@/lib/api-error";
import { deletePosition, updatePosition } from "@/actions/positions";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, ctx: RouteContext) {
  try {
    const { id } = await ctx.params;
    const user = await getCurrentUser();
    const position = await prisma.position.findUnique({
      where: { id },
      include: {
        classifications: { orderBy: { classifiedAt: "desc" }, take: 10 },
      },
    });
    if (!position || position.deletedAt) {
      throw new ApiError(404, "Position not found", "not_found");
    }
    if (position.userId !== user.id) {
      throw new ApiError(403, "Forbidden", "forbidden");
    }
    return NextResponse.json({
      position,
      classifications: position.classifications,
    });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const { id } = await ctx.params;
    const body = await req.json();
    await updatePosition(id, body);
    const position = await prisma.position.findUnique({ where: { id } });
    return NextResponse.json({ position });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function DELETE(_req: NextRequest, ctx: RouteContext) {
  try {
    const { id } = await ctx.params;
    await deletePosition(id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return handleApiError(e);
  }
}

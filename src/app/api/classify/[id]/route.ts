import { NextResponse, type NextRequest } from "next/server";
import { reclassifyPosition } from "@/actions/positions";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_req: NextRequest, ctx: RouteContext) {
  try {
    const { id } = await ctx.params;
    const result = await reclassifyPosition(id);
    const classifications = await prisma.classificationRule.findMany({
      where: { positionId: id },
      orderBy: { classifiedAt: "desc" },
      take: 2,
    });
    return NextResponse.json({
      health: result.health,
      tax: result.tax,
      classifications,
    });
  } catch (e) {
    return handleApiError(e);
  }
}

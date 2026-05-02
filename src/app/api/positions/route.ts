import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createPosition } from "@/actions/positions";
import { handleApiError } from "@/lib/api-error";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const positions = await prisma.position.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({ positions });
  } catch (e) {
    return handleApiError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const result = await createPosition(body);
    const position = await prisma.position.findUnique({
      where: { id: result.id },
    });
    return NextResponse.json({ position }, { status: 201 });
  } catch (e) {
    return handleApiError(e);
  }
}

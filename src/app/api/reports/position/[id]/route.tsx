import { renderToStream, type DocumentProps } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import type { Position, ClassificationRule } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiError, handleApiError } from "@/lib/api-error";
import { createAuditLog } from "@/lib/audit-log";
import { PositionWriteoffPDF } from "@/pdf/PositionWriteoffPDF";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function makePositionDoc(opts: {
  position: Position;
  classifications: ClassificationRule[];
}): ReactElement<DocumentProps> {
  return (
    <PositionWriteoffPDF
      position={opts.position}
      classifications={opts.classifications}
    />
  ) as unknown as ReactElement<DocumentProps>;
}

export async function GET(_req: Request, ctx: RouteContext) {
  try {
    const { id } = await ctx.params;
    const user = await getCurrentUser();
    const position = await prisma.position.findUnique({
      where: { id },
      include: {
        classifications: {
          orderBy: { classifiedAt: "desc" },
          take: 4,
        },
      },
    });
    if (!position || position.deletedAt) {
      throw new ApiError(404, "Position not found", "not_found");
    }
    if (position.userId !== user.id) {
      throw new ApiError(403, "Forbidden", "forbidden");
    }

    const doc = makePositionDoc({
      position,
      classifications: position.classifications,
    });
    const stream = await renderToStream(doc);

    await createAuditLog({
      userId: user.id,
      action: "pdf.generate",
      entityType: "Position",
      entityId: id,
    });

    const safeName = position.companyName.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    return new Response(stream as unknown as ReadableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="markzero-${safeName}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return handleApiError(e);
  }
}

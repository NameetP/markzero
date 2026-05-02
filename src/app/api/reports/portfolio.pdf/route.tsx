import { renderToStream, type DocumentProps } from "@react-pdf/renderer";
import type { ReactElement } from "react";
import type { Position, ClassificationRule } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { handleApiError } from "@/lib/api-error";
import { createAuditLog } from "@/lib/audit-log";
import { PortfolioRollupPDF } from "@/pdf/PortfolioRollupPDF";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function makePortfolioDoc(opts: {
  positions: Array<Position & { classifications: ClassificationRule[] }>;
  email: string;
  taxYear: number;
}): ReactElement<DocumentProps> {
  return (
    <PortfolioRollupPDF
      positions={opts.positions}
      userEmail={opts.email}
      taxYear={opts.taxYear}
    />
  ) as unknown as ReactElement<DocumentProps>;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    const positions = await prisma.position.findMany({
      where: { userId: user.id, deletedAt: null },
      include: {
        classifications: {
          orderBy: { classifiedAt: "desc" },
          take: 4,
        },
      },
      orderBy: { companyName: "asc" },
    });

    const taxYear = new Date().getFullYear();
    const doc = makePortfolioDoc({ positions, email: user.email, taxYear });
    const stream = await renderToStream(doc);

    await createAuditLog({
      userId: user.id,
      action: "pdf.generate",
      entityType: "PortfolioReport",
      metadata: { taxYear, positionCount: positions.length },
    });

    return new Response(stream as unknown as ReadableStream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="markzero-portfolio-${taxYear}.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (e) {
    return handleApiError(e);
  }
}

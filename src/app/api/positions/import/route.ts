import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ApiError, handleApiError } from "@/lib/api-error";
import { MAX_CSV_BYTES, parsePositionsCsv } from "@/lib/csv";
import { classifyHealth } from "@/lib/classify-health";
import { classifyTax } from "@/lib/classify-tax";
import { createAuditLog } from "@/lib/audit-log";
import type { HealthClassification, TaxTreatment } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    const contentType = req.headers.get("content-type") || "";
    let csvText = "";

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        throw new ApiError(400, "Missing file in upload", "missing_file");
      }
      if (file.size > MAX_CSV_BYTES) {
        throw new ApiError(413, "CSV exceeds 2 MB limit", "too_large");
      }
      const lower = (file.name || "").toLowerCase();
      const okType =
        file.type === "text/csv" ||
        file.type === "application/vnd.ms-excel" ||
        lower.endsWith(".csv");
      if (!okType) {
        throw new ApiError(415, "Only .csv files are accepted", "unsupported_media");
      }
      csvText = await file.text();
    } else if (contentType.includes("text/csv") || contentType.includes("text/plain")) {
      csvText = await req.text();
      if (csvText.length > MAX_CSV_BYTES) {
        throw new ApiError(413, "CSV exceeds 2 MB limit", "too_large");
      }
    } else {
      throw new ApiError(
        415,
        "Send multipart/form-data with a .csv file or text/csv body",
        "unsupported_media"
      );
    }

    const { rows, skipped, errors } = parsePositionsCsv(csvText);
    if (rows.length === 0) {
      return NextResponse.json(
        { imported: 0, skipped, errors: errors.length ? errors : ["No valid rows found."] },
        { status: 400 }
      );
    }

    let imported = 0;
    for (const r of rows) {
      const created = await prisma.position.create({
        data: {
          userId: user.id,
          companyName: r.companyName,
          ticker: r.ticker,
          securityType: r.securityType,
          sharesOrUnits: r.sharesOrUnits,
          costBasis: r.costBasis,
          acquisitionDate: r.acquisitionDate,
          status: r.status,
          notes: r.notes,
        },
      });

      // Classify in-place; persist ClassificationRule rows.
      const h = classifyHealth({
        bankruptcyFiled: created.bankruptcyFiled,
        deadOnDate: created.deadOnDate,
        websiteAlive: created.websiteAlive,
        founderActive: created.founderActive,
        lastFundingDate: created.lastFundingDate,
      });
      const t = classifyTax({
        securityType: created.securityType,
        status: created.status,
        healthClassification: h.output as HealthClassification,
        acquisitionDate: created.acquisitionDate,
        qsbsEligible: created.qsbsEligible,
        ordinaryLossEligible: created.ordinaryLossEligible,
        costBasis: created.costBasis,
        dissolutionEvidence: created.dissolutionEvidence,
      });
      await prisma.$transaction([
        prisma.classificationRule.create({
          data: {
            positionId: created.id,
            classifier: "health",
            ruleApplied: h.ruleApplied,
            output: h.output,
            confidence: h.confidence,
            reasoning: h.reasoning,
            inputsJson: JSON.stringify({ source: "csv.import" }),
          },
        }),
        prisma.classificationRule.create({
          data: {
            positionId: created.id,
            classifier: "tax",
            ruleApplied: t.ruleApplied,
            output: t.output,
            confidence: t.confidence,
            reasoning: t.reasoning,
            inputsJson: JSON.stringify({ source: "csv.import" }),
          },
        }),
        prisma.position.update({
          where: { id: created.id },
          data: {
            healthClassification: h.output as HealthClassification,
            taxTreatment: t.output as TaxTreatment,
          },
        }),
      ]);
      imported++;
    }

    await createAuditLog({
      userId: user.id,
      action: "csv.import",
      metadata: { imported, skipped, errorCount: errors.length },
    });

    return NextResponse.json({ imported, skipped, errors });
  } catch (e) {
    return handleApiError(e);
  }
}

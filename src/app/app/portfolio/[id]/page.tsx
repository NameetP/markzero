import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { PositionDetail } from "@/components/PositionDetail";
import { Button } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const p = await prisma.position.findUnique({ where: { id } });
  return {
    title: p ? `${p.companyName} — MarkZero` : "Position — MarkZero",
  };
}

export default async function PositionPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const position = await prisma.position.findUnique({
    where: { id },
    include: {
      classifications: { orderBy: { classifiedAt: "desc" }, take: 4 },
    },
  });

  if (!position || position.deletedAt) notFound();
  if (position.userId !== user.id) notFound();

  return (
    <>
      <PageHeader
        eyebrow="Portfolio · Position detail"
        title={position.companyName}
        description="Full classification trail, signals, evidence, and audit log."
        actions={
          <Button href="/app/portfolio" variant="ghost" size="sm">
            ← Back to portfolio
          </Button>
        }
      />
      <PositionDetail
        position={position}
        classifications={position.classifications}
      />
    </>
  );
}

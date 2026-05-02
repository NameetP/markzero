import { notFound } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { PositionForm } from "@/components/PositionForm";
import { Button } from "@/components/ui/Button";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export const metadata = {
  title: "Edit position — MarkZero",
};

export default async function EditPositionPage({ params }: Props) {
  const { id } = await params;
  const user = await getCurrentUser();
  const position = await prisma.position.findUnique({ where: { id } });
  if (!position || position.deletedAt) notFound();
  if (position.userId !== user.id) notFound();

  return (
    <>
      <PageHeader
        eyebrow={`Portfolio · Edit · ${position.companyName}`}
        title="Edit position."
        description="Saving runs both classifiers and writes a new ClassificationRule row to the audit trail."
        actions={
          <Button href={`/app/portfolio/${id}`} variant="ghost" size="sm">
            ← Back to position
          </Button>
        }
      />
      <div className="px-6 sm:px-10 max-w-[1100px] mx-auto py-10">
        <PositionForm position={position} positionId={id} />
      </div>
    </>
  );
}

import { Plus, Upload } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { PositionTable } from "@/components/PositionTable";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/EmptyState";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Portfolio — MarkZero",
};

export default async function PortfolioPage() {
  const user = await getCurrentUser();
  const positions = await prisma.position.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <>
      <PageHeader
        eyebrow="Portfolio"
        title="All positions, classified."
        description="Filter by health and tax treatment. Click any row to open the full classification trail."
        actions={
          <>
            <Button href="/app/portfolio/new" size="sm" variant="secondary">
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
            <Button href="/app/portfolio/import" size="sm" variant="primary">
              <Upload className="w-3.5 h-3.5" /> Import CSV
            </Button>
          </>
        }
      />
      <div className="px-6 sm:px-10 max-w-[1400px] mx-auto py-10">
        {positions.length === 0 ? (
          <EmptyState
            title="No positions yet."
            description="Use Add to enter a single position, or Import CSV to bulk-load from Carta / AngelList."
          />
        ) : (
          <PositionTable positions={positions} />
        )}
      </div>
    </>
  );
}

import { PageHeader } from "@/components/PageHeader";
import { PositionForm } from "@/components/PositionForm";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Add position — MarkZero",
};

export default function NewPositionPage() {
  return (
    <>
      <PageHeader
        eyebrow="Portfolio · New position"
        title="Add a position."
        description="Five sections, ~90 seconds. The classifier runs automatically on save and persists an audit trail with the rule that fired."
        actions={
          <Button href="/app/portfolio" variant="ghost" size="sm">
            ← Back to portfolio
          </Button>
        }
      />
      <div className="px-6 sm:px-10 max-w-[1100px] mx-auto py-10">
        <PositionForm />
      </div>
    </>
  );
}

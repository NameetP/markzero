import { PageHeader } from "@/components/PageHeader";
import { CSVImporter } from "@/components/CSVImporter";
import { Button } from "@/components/ui/Button";

export const metadata = {
  title: "Import CSV — MarkZero",
};

export default function ImportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Portfolio · Import"
        title="Drop your portfolio CSV."
        description="Carta, AngelList, or any spreadsheet with company, basis, and acquisition date columns. We auto-map headers — review before you commit."
        actions={
          <Button href="/app/portfolio" variant="ghost" size="sm">
            ← Back to portfolio
          </Button>
        }
      />
      <div className="px-6 sm:px-10 max-w-[1100px] mx-auto py-10">
        <CSVImporter />
      </div>
    </>
  );
}

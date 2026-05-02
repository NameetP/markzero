"use client";
import * as React from "react";
import { Upload, FileText, Check, X } from "lucide-react";
import { Button } from "./ui/Button";
import { cn } from "@/lib/cn";

type Step = "drop" | "map" | "confirm";

interface ColumnMapping {
  source: string;
  target: string | null;
}

const TARGET_FIELDS = [
  { value: "companyName", label: "Company name" },
  { value: "securityType", label: "Security type" },
  { value: "sharesOrUnits", label: "Shares / units" },
  { value: "costBasis", label: "Cost basis" },
  { value: "acquisitionDate", label: "Acquisition date" },
  { value: "lastFundingDate", label: "Last funding date" },
  { value: "notes", label: "Notes" },
  { value: "__skip__", label: "— Skip column —" },
];

// Heuristic guesser — Carta + AngelList header conventions
function guessTarget(source: string): string {
  const s = source.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (/(company|issuer|name)/.test(s)) return "companyName";
  if (/(security|type|class|instrument)/.test(s)) return "securityType";
  if (/(shares|units|quantity|qty)/.test(s)) return "sharesOrUnits";
  if (/(basis|cost|invested|amount|investment)/.test(s)) return "costBasis";
  if (/(acquired|purchase|invest|date)/.test(s) && !/funding/.test(s)) return "acquisitionDate";
  if (/(funding|round|priced)/.test(s)) return "lastFundingDate";
  if (/(notes|memo|comment)/.test(s)) return "notes";
  return "__skip__";
}

export function CSVImporter() {
  const [step, setStep] = React.useState<Step>("drop");
  const [filename, setFilename] = React.useState<string>("");
  const [file, setFile] = React.useState<File | null>(null);
  const [previewRows, setPreviewRows] = React.useState<string[][]>([]);
  const [mappings, setMappings] = React.useState<ColumnMapping[]>([]);
  const [importing, setImporting] = React.useState(false);
  const [imported, setImported] = React.useState(0);
  const [skipped, setSkipped] = React.useState(0);
  const [errors, setErrors] = React.useState<string[]>([]);

  const onDrop = React.useCallback(
    async (f: File) => {
      setFile(f);
      setFilename(f.name);
      setErrors([]);
      // Lightweight parser — frontend stub uses a simple split-by-comma to keep
      // the build dependency-free at this layer; real parsing happens server-side
      // via papaparse.
      const text = await f.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length === 0) return;
      const head = lines[0].split(",").map((h) => h.trim());
      const rows = lines.slice(1, 6).map((l) => l.split(",").map((c) => c.trim()));
      setPreviewRows(rows);
      setMappings(head.map((h) => ({ source: h, target: guessTarget(h) })));
      setStep("map");
    },
    []
  );

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onDrop(f);
  };

  const onConfirm = async () => {
    if (!file) return;
    setImporting(true);
    setErrors([]);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/positions/import", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = json?.error || `Import failed (${res.status})`;
        setErrors([msg, ...(json?.errors ?? [])]);
        setImporting(false);
        return;
      }
      setImported(Number(json?.imported ?? 0));
      setSkipped(Number(json?.skipped ?? 0));
      setErrors(Array.isArray(json?.errors) ? json.errors : []);
    } catch (e) {
      setErrors([e instanceof Error ? e.message : "Import failed"]);
    } finally {
      setImporting(false);
      setStep("confirm");
    }
  };

  return (
    <div>
      {/* Step indicator */}
      <ol className="flex items-center gap-3 mb-10">
        {(["drop", "map", "confirm"] as Step[]).map((s, i) => {
          const active = step === s;
          const done =
            (step === "map" && s === "drop") ||
            (step === "confirm" && (s === "drop" || s === "map"));
          return (
            <React.Fragment key={s}>
              <li className="flex items-center gap-2">
                <span
                  className={cn(
                    "w-6 h-6 inline-flex items-center justify-center text-[11px] font-mono border tabular",
                    active &&
                      "bg-[var(--color-ink)] text-[var(--color-paper)] border-[var(--color-ink)]",
                    done &&
                      "bg-[var(--color-emerald-ink)] text-[#FAFAF8] border-[var(--color-emerald-ink)]",
                    !active &&
                      !done &&
                      "bg-transparent text-[var(--color-ink-muted)] border-[var(--color-hairline)]"
                  )}
                >
                  {done ? <Check className="w-3 h-3" /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-[12px] uppercase tracking-[0.12em]",
                    active ? "text-[var(--color-ink)]" : "text-[var(--color-ink-muted)]"
                  )}
                >
                  {s === "drop" && "Upload"}
                  {s === "map" && "Map columns"}
                  {s === "confirm" && "Confirm"}
                </span>
              </li>
              {i < 2 && <span className="flex-1 h-px bg-[var(--color-hairline)] mx-2 max-w-[60px]" />}
            </React.Fragment>
          );
        })}
      </ol>

      {/* Step 1 — Drop */}
      {step === "drop" && (
        <div>
          <label className="block">
            <input
              type="file"
              accept=".csv,text/csv"
              className="sr-only"
              onChange={onFileInput}
            />
            <div className="border-2 border-dashed border-[var(--color-hairline)] hover:border-[var(--color-ink)] transition-colors p-16 text-center cursor-pointer bg-ledger">
              <Upload className="w-8 h-8 text-[var(--color-ink-muted)] mx-auto mb-4" />
              <div className="font-display text-2xl tracking-tight mb-2">
                Drop your portfolio CSV
              </div>
              <p className="text-sm text-[var(--color-ink-muted)] max-w-md mx-auto">
                Carta export, AngelList Quant export, or any CSV with company,
                cost basis, and acquisition date columns. Max 500 rows, 2 MB.
              </p>
              <div className="text-[11px] text-[var(--color-ink-muted)] mt-6 uppercase tracking-[0.12em]">
                Click or drag to upload
              </div>
            </div>
          </label>

          <div className="mt-8 grid sm:grid-cols-3 gap-4 text-[12px] text-[var(--color-ink-muted)]">
            {[
              "Carta — Holdings export",
              "AngelList — Investments CSV",
              "Generic — your own spreadsheet",
            ].map((s) => (
              <div
                key={s}
                className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-4"
              >
                <FileText className="w-4 h-4 mb-2 text-[var(--color-ink-soft)]" />
                <div className="text-[var(--color-ink)] text-[13px]">{s}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Map */}
      {step === "map" && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                File
              </div>
              <div className="font-mono text-[14px] text-[var(--color-ink)] mt-1">
                {filename}
              </div>
            </div>
            <button
              onClick={() => setStep("drop")}
              className="text-[12px] text-[var(--color-ink-muted)] hover:text-[var(--color-ink)] transition-colors"
            >
              <X className="w-3 h-3 inline mr-1" /> Replace file
            </button>
          </div>

          <div className="border border-[var(--color-hairline)] divide-y divide-[var(--color-hairline-soft)]">
            <div className="grid grid-cols-[1fr_1fr_2fr] gap-4 px-4 py-3 bg-[var(--color-paper-card)] text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
              <div>Source column</div>
              <div>Maps to</div>
              <div>Sample data</div>
            </div>
            {mappings.map((m, idx) => (
              <div
                key={`${m.source}-${idx}`}
                className="grid grid-cols-[1fr_1fr_2fr] gap-4 px-4 py-3 items-center"
              >
                <div className="font-mono text-[13px] text-[var(--color-ink)]">
                  {m.source}
                </div>
                <select
                  value={m.target ?? "__skip__"}
                  onChange={(e) => {
                    const next = [...mappings];
                    next[idx] = { ...m, target: e.target.value };
                    setMappings(next);
                  }}
                  className="bg-transparent border-b border-[var(--color-hairline)] text-[13px] text-[var(--color-ink)] py-1 outline-none"
                >
                  {TARGET_FIELDS.map((f) => (
                    <option key={f.value} value={f.value} className="bg-[var(--color-paper)]">
                      {f.label}
                    </option>
                  ))}
                </select>
                <div className="font-mono text-[12px] text-[var(--color-ink-muted)] truncate">
                  {previewRows.map((r) => r[idx]).filter(Boolean).slice(0, 2).join(" · ") || "—"}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button onClick={onConfirm} variant="primary" disabled={importing}>
              {importing ? "Importing…" : `Import ${previewRows.length} positions`}
            </Button>
            <Button onClick={() => setStep("drop")} variant="ghost">
              Back
            </Button>
            <p className="text-[11px] text-[var(--color-ink-muted)] ml-auto">
              We will run the health and tax classifiers on every imported position.
            </p>
          </div>
        </div>
      )}

      {/* Step 3 — Confirm */}
      {step === "confirm" && (
        <div className="border border-[var(--color-hairline)] bg-[var(--color-paper-card)] p-10 text-center">
          <div
            className={cn(
              "inline-flex items-center justify-center w-12 h-12 rounded-full mb-4",
              imported > 0
                ? "bg-[var(--color-emerald-ink)] text-[#FAFAF8]"
                : "bg-[var(--color-sienna)] text-[#FAFAF8]"
            )}
          >
            {imported > 0 ? <Check className="w-6 h-6" /> : <X className="w-6 h-6" />}
          </div>
          <h3 className="font-display text-3xl tracking-tight mb-2">
            {imported > 0
              ? `Imported ${imported} position${imported === 1 ? "" : "s"}`
              : "No rows imported"}
          </h3>
          {skipped > 0 && (
            <p className="text-[12px] text-[var(--color-ink-muted)] tabular mb-2">
              {skipped} row{skipped === 1 ? "" : "s"} skipped (missing required fields).
            </p>
          )}
          <p className="text-sm text-[var(--color-ink-muted)] mb-6 max-w-md mx-auto">
            {imported > 0
              ? "Each position has been classified for both health and tax treatment. Review them in the portfolio table."
              : "Check that your CSV includes columns for company name, cost basis, and acquisition date."}
          </p>
          {errors.length > 0 && (
            <div className="text-left max-w-xl mx-auto mb-6 border border-[var(--color-hairline)] bg-[var(--color-paper)] p-4">
              <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
                Notes
              </div>
              <ul className="text-[12px] text-[var(--color-ink-soft)] space-y-1 font-mono">
                {errors.slice(0, 8).map((e, i) => (
                  <li key={i}>• {e}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="inline-flex gap-3">
            <Button href="/app/portfolio" variant="primary">
              Open portfolio
            </Button>
            <Button
              onClick={() => {
                setStep("drop");
                setImported(0);
                setSkipped(0);
                setErrors([]);
                setPreviewRows([]);
                setFilename("");
                setFile(null);
              }}
              variant="ghost"
            >
              Import another file
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";
import { motion } from "framer-motion";
import { Button } from "./ui/Button";
import { compactUSD, formatNumber } from "@/lib/format";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-[var(--color-hairline)]">
      <div className="bg-ledger">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-20 pb-24 lg:pt-32 lg:pb-40 grid lg:grid-cols-[1.15fr_1fr] gap-16 items-center">
          {/* Left — copy */}
          <div>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
              className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-8 flex items-center gap-3"
            >
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
              For active angel investors · 2026 tax year
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05 }}
              className="font-display tracking-tight text-[44px] sm:text-[60px] lg:text-[76px] leading-[0.97] text-[var(--color-ink)]"
            >
              Your angel
              <br />
              portfolio.{" "}
              <span className="italic text-[var(--color-sienna)]">Audited.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="text-[17px] lg:text-[19px] text-[var(--color-ink-soft)] mt-8 leading-snug max-w-xl"
            >
              Find the dead positions. Classify each loss under §165(g),
              §1244, or §1202 QSBS. Walk into your CPA with a Schedule
              D-ready package — not a Google Doc and a guilty feeling.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="flex flex-wrap items-center gap-3 mt-10"
            >
              <Button href="/app/dashboard" size="lg" variant="primary">
                Audit my portfolio — free
              </Button>
              <Button href="#sample-report" size="lg" variant="ghost">
                See sample report →
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-12 pt-8 border-t border-[var(--color-hairline)] grid grid-cols-3 gap-6 max-w-2xl"
            >
              <Stat label="Avg loss surfaced" value="$90K+" />
              <Stat label="Per §1244 loss" value="$15K saved" />
              <Stat label="Built for" value="10–100+ positions" />
            </motion.div>
          </div>

          {/* Right — sample audit card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative"
          >
            <SampleAuditCard />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-1">
        {label}
      </div>
      <div className="font-display text-2xl tracking-tight text-[var(--color-ink)] tabular">
        {value}
      </div>
    </div>
  );
}

function SampleAuditCard() {
  return (
    <div className="border border-[var(--color-hairline)] bg-[var(--color-paper)] shadow-[0_2px_24px_-12px_rgba(10,10,10,0.18)]">
      {/* Header */}
      <div className="border-b border-[var(--color-hairline)] px-6 py-4 flex items-center justify-between bg-[var(--color-paper-card)]">
        <div className="flex items-center gap-3">
          <span className="font-mono text-xs text-[var(--color-sienna)]">↘0</span>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)]">
            Portfolio audit / Marcus K. / 2026
          </span>
        </div>
        <span className="text-[10px] tabular text-[var(--color-ink-muted)]">REV. 1</span>
      </div>

      {/* Body */}
      <div className="p-6 space-y-6">
        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-2">
            Findings
          </div>
          <div className="font-display text-[42px] leading-none tracking-tight tabular text-[var(--color-ink)]">
            {compactUSD(187_500)}
            <span className="text-[var(--color-sienna)]">.</span>
          </div>
          <div className="text-[12px] text-[var(--color-ink-muted)] mt-2 tabular">
            Unrealized losses across {formatNumber(35)} positions
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px bg-[var(--color-hairline)] border border-[var(--color-hairline)]">
          {[
            { k: "Dead", v: "12", tone: "var(--color-sienna)" },
            { k: "Dying", v: "5", tone: "var(--color-amber-ink)" },
            { k: "Zombie", v: "8", tone: "var(--color-zinc-ink)" },
            { k: "Alive", v: "10", tone: "var(--color-emerald-ink)" },
          ].map((item) => (
            <div key={item.k} className="bg-[var(--color-paper)] p-4">
              <div className="flex items-center gap-2">
                <span
                  className="w-1.5 h-1.5 rounded-full inline-block"
                  style={{ backgroundColor: item.tone }}
                />
                <span className="text-[10px] uppercase tracking-[0.12em] text-[var(--color-ink-muted)]">
                  {item.k}
                </span>
              </div>
              <div className="font-display text-3xl tabular text-[var(--color-ink)] mt-2 leading-none">
                {item.v}
              </div>
            </div>
          ))}
        </div>

        <div>
          <div className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-3">
            Tax treatment
          </div>
          <div className="space-y-2">
            {[
              { l: "§1244 ordinary loss", c: "4 positions", n: "$50K", tone: "var(--color-emerald-ink)" },
              { l: "§165(g) worthless", c: "6 positions", n: "$92K", tone: "var(--color-zinc-ink)" },
              { l: "§1001 disposed", c: "2 positions", n: "$30K", tone: "var(--color-blue-ink)" },
              { l: "Manual review", c: "3 positions", n: "$15K", tone: "var(--color-amber-ink)" },
            ].map((row) => (
              <div
                key={row.l}
                className="flex items-baseline justify-between gap-3 py-2 border-b border-[var(--color-hairline-soft)] last:border-b-0"
              >
                <div className="flex items-center gap-2">
                  <span className="w-1 h-3" style={{ backgroundColor: row.tone }} />
                  <span className="text-[13px] text-[var(--color-ink)]">{row.l}</span>
                  <span className="text-[11px] text-[var(--color-ink-muted)]">{row.c}</span>
                </div>
                <span className="font-mono tabular text-[13px] text-[var(--color-ink)]">{row.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 py-3 border-t border-[var(--color-hairline)] text-[10px] text-[var(--color-ink-muted)] bg-[var(--color-paper-card)] tabular flex items-center justify-between">
        <span>Schedule D / Form 8949 ready</span>
        <span>Generated by MarkZero</span>
      </div>
    </div>
  );
}

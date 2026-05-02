const problems = [
  {
    num: "01",
    title: "Most failed startups never formally dissolve.",
    body: "You have 35 angel checks. Eight of them are dead but technically still exist on paper. Every February you try to remember which ones, then give up and tell your CPA \"some of these probably need write-offs.\" The losses sit there compounding into next year.",
  },
  {
    num: "02",
    title: "Each loss has a different IRS treatment.",
    body: "§165(g) capital, §1244 ordinary up to $50K, §1202 QSBS asymmetry — they all want different documentation and produce wildly different outcomes. Default capital treatment leaves $4–15K on the table per qualifying §1244 position.",
  },
  {
    num: "03",
    title: "Substantiation is what gets disallowed.",
    body: "\"I just decided it was worthless\" is the #1 audit kill. The IRS wants a Ch. 7 petition, a Cert. of Dissolution, or a $1 sale to an unrelated buyer — fixed to a specific tax year, with documentation you can produce three years later.",
  },
];

export function ProblemSection() {
  return (
    <section className="py-24 lg:py-32 border-b border-[var(--color-hairline)]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-20 items-start">
          <div className="lg:sticky lg:top-32">
            <div className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ink-muted)] mb-6 flex items-center gap-3">
              <span className="w-8 h-px bg-[var(--color-sienna)]" />
              The problem
            </div>
            <h2 className="font-display text-4xl lg:text-5xl tracking-tight leading-[1.05] text-[var(--color-ink)]">
              The annual{" "}
              <span className="italic">angel write-off ritual</span> is broken in
              three places.
            </h2>
            <p className="text-[15px] text-[var(--color-ink-soft)] mt-6 leading-relaxed max-w-md">
              Every active angel knows this Saturday in February. Second coffee.
              35 rows in a sheet. Half are zombies. The other half — who
              knows.
            </p>
          </div>

          <ol className="divide-y divide-[var(--color-hairline)]">
            {problems.map((p) => (
              <li
                key={p.num}
                className="grid grid-cols-[44px_1fr] gap-6 py-8 first:pt-0 last:pb-0"
              >
                <div className="font-mono text-[12px] text-[var(--color-sienna)] tabular pt-1">
                  {p.num}
                </div>
                <div>
                  <h3 className="font-display text-2xl lg:text-[28px] tracking-tight leading-[1.15] text-[var(--color-ink)]">
                    {p.title}
                  </h3>
                  <p className="text-[15px] text-[var(--color-ink-soft)] mt-3 leading-relaxed">
                    {p.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

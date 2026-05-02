import Link from "next/link";
import { Logo } from "./Logo";

const footerColumns = [
  {
    title: "Product",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/app/dashboard", label: "Open dashboard" },
      { href: "/sign-up", label: "Get started" },
    ],
  },
  {
    title: "Resource",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/disclaimer", label: "Disclaimer" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "mailto:hello@markzero.com", label: "hello@markzero.com" },
      { href: "https://x.com/markzero", label: "Twitter" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-hairline)] bg-[var(--color-paper)]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
          <div className="col-span-2 max-w-sm">
            <Logo />
            <p className="text-[13px] text-[var(--color-ink-muted)] leading-relaxed mt-4">
              The annual checkup for your angel portfolio. Find dead positions.
              Classify the losses. Walk into your CPA with a Schedule
              D-ready package.
            </p>
          </div>
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ink-muted)] mb-4">
                {col.title}
              </h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-[var(--color-ink-soft)] hover:text-[var(--color-ink)] transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-[var(--color-hairline)] grid md:grid-cols-2 gap-6 text-[11px] text-[var(--color-ink-muted)] leading-relaxed">
          <p>
            MarkZero is a software tool for organizing tax documents. We are
            not a tax preparer, tax advisor, broker-dealer, attorney, or
            investment advisor. All classifications are heuristic suggestions
            for discussion with your CPA. Consult a qualified tax professional
            before filing any return. Read the full{" "}
            <Link
              href="/disclaimer"
              className="text-[var(--color-ink-soft)] underline underline-offset-2"
            >
              disclaimer
            </Link>
            .
          </p>
          <p className="md:text-right">
            © {year} MarkZero. Built by an angel for angels — Drumworks.
          </p>
        </div>
      </div>
    </footer>
  );
}

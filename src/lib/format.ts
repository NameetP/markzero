// Formatting helpers for currency, dates, holding periods.

const USD_FMT = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const USD_FMT_PRECISE = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const NUMBER_FMT = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const DATE_FMT_SHORT = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
});

export function formatUSD(value: number, opts?: { precise?: boolean }): string {
  return opts?.precise ? USD_FMT_PRECISE.format(value) : USD_FMT.format(value);
}

export function formatNumber(value: number): string {
  return NUMBER_FMT.format(value);
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return DATE_FMT.format(d);
}

export function formatDateShort(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  return DATE_FMT_SHORT.format(d);
}

export function monthsBetween(from: Date, to: Date = new Date()): number {
  const fromTime = from.getTime();
  const toTime = to.getTime();
  const ms = toTime - fromTime;
  return Math.floor(ms / (1000 * 60 * 60 * 24 * 30.44));
}

export function yearsBetween(from: Date, to: Date = new Date()): number {
  const months = monthsBetween(from, to);
  return Math.floor((months / 12) * 10) / 10;
}

export function holdingPeriodLabel(acquired: Date | string): string {
  const d = typeof acquired === "string" ? new Date(acquired) : acquired;
  const months = monthsBetween(d);
  if (months < 12) {
    return `${months} mo · short-term`;
  }
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (years >= 5) {
    return `${years}y ${remMonths}m · QSBS-eligible`;
  }
  return `${years}y ${remMonths}m · long-term`;
}

export function compactUSD(value: number): string {
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `$${(value / 1_000).toFixed(0)}K`;
  }
  return `$${value.toFixed(0)}`;
}

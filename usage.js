export function clean(input) {
  const rows = new Map();
  let invalid = 0,
    duplicates = 0,
    conflicts = 0;
  for (const item of input) {
    const { date, service, requests, errors } = item ?? {};
    const name = typeof service === "string" && service.trim();
    if (
      !name ||
      typeof date !== "string" ||
      !/^\d{4}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      !Number.isSafeInteger(requests) ||
      !Number.isSafeInteger(errors) ||
      errors < 0 ||
      errors > requests
    ) {
      invalid++;
      continue;
    }
    const key = date + name.toLowerCase();
    const existing = rows.get(key);
    if (existing) {
      if (existing.requests === requests && existing.errors === errors)
        duplicates++;
      else conflicts++;
      continue;
    }
    rows.set(key, { date, service: name.toLowerCase(), requests, errors });
  }
  return {
    rows: [...rows.values()].sort((a, b) => a.date.localeCompare(b.date)),
    invalid,
    duplicates,
    conflicts,
  };
}

export function totals(rows) {
  const requests = rows.reduce((sum, r) => sum + r.requests, 0);
  const errors = rows.reduce((sum, r) => sum + r.errors, 0);
  return {
    requests,
    errors,
    rate: requests ? (100 * errors) / requests : null,
  };
}

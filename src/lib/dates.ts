export function yearsSince(start: string, asOf: string) {
  const from = new Date(`${start}T00:00:00Z`);
  const to = new Date(`${asOf}T00:00:00Z`);
  return Math.max(
    0,
    to.getUTCFullYear() -
      from.getUTCFullYear() -
      (to.getUTCMonth() < from.getUTCMonth() ||
      (to.getUTCMonth() === from.getUTCMonth() && to.getUTCDate() < from.getUTCDate())
        ? 1
        : 0),
  );
}
export function monthYear(date: string, locale: 'es' | 'en') {
  return new Intl.DateTimeFormat(locale === 'es' ? 'es-AR' : 'en', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

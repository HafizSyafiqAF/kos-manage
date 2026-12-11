export function calculateLeaseEndDate(startDate: string | Date, durationMonths: number): Date {
  const start =
    typeof startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(startDate)
      ? (() => {
          const [y, m, d] = startDate.split('-').map(Number);
          return new Date(y, m - 1, d);
        })()
      : new Date(startDate);

  const months = Math.max(1, Number(durationMonths) || 1);
  const targetYear = start.getFullYear();
  const targetMonth = start.getMonth() + months;
  const day = start.getDate();
  const lastDayOfTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  return new Date(targetYear, targetMonth, Math.min(day, lastDayOfTargetMonth));
}

export function formatLeaseDateShort(date: string | Date): string {
  const d =
    typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? (() => {
          const [y, m, day] = date.split('-').map(Number);
          return new Date(y, m - 1, day);
        })()
      : new Date(date);

  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLeaseDateLong(date: string | Date): string {
  const d =
    typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? (() => {
          const [y, m, day] = date.split('-').map(Number);
          return new Date(y, m - 1, day);
        })()
      : new Date(date);

  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

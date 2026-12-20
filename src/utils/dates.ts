export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getMondayOfWeek(date: Date = new Date()): string {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toISODate(d);
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function getWeekDates(weekStartISO: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStartISO, i));
}

export function formatWeekRange(weekStartISO: string): string {
  const start = parseISODate(weekStartISO);
  const end = parseISODate(addDays(weekStartISO, 6));
  const opts: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
  const year = end.getFullYear();
  return `${start.toLocaleDateString('en-US', opts)} – ${end.toLocaleDateString('en-US', opts)}, ${year}`;
}

export function formatShortDate(iso: string): string {
  const d = parseISODate(iso);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatDayLabel(iso: string): { dayName: string; dayNum: string; isWeekend: boolean } {
  const d = parseISODate(iso);
  const day = d.getDay();
  return {
    dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: String(d.getDate()),
    isWeekend: day === 0 || day === 6,
  };
}

export function countBusinessDays(startISO: string, endISO: string): number {
  const start = parseISODate(startISO);
  const end = parseISODate(endISO);
  if (end < start) return 0;
  let count = 0;
  const cur = new Date(start);
  while (cur <= end) {
    const day = cur.getDay();
    if (day !== 0 && day !== 6) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatHours(hours: number): string {
  return `${hours.toFixed(1)}h`;
}

export function isTodayISO(iso: string): boolean {
  return iso === toISODate(new Date());
}

export function getMonthDayParts(iso: string): { month: string; day: string; weekday: string } {
  const d = parseISODate(iso);
  return {
    month: d.toLocaleDateString('en-US', { month: 'short' }),
    day: String(d.getDate()),
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

export function formatElapsedDuration(
  checkInTimestamp: number | null | undefined,
  baseMinutes: number,
  nowMs: number
): { label: string; totalMinutes: number } {
  const activeSeconds = checkInTimestamp ? Math.max(0, Math.floor((nowMs - checkInTimestamp) / 1000)) : 0;
  const totalSeconds = Math.max(0, Math.round(baseMinutes * 60) + activeSeconds);
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    label: `${pad(hrs)}:${pad(mins)}:${pad(secs)}`,
    totalMinutes: totalSeconds / 60,
  };
}

export function formatTenure(startDateISO: string): string {
  const start = parseISODate(startDateISO);
  const now = new Date();
  let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
  if (months < 0) months = 0;
  const years = Math.floor(months / 12);
  const remMonths = months % 12;
  if (years === 0) return `${remMonths} mo${remMonths === 1 ? '' : 's'}`;
  if (remMonths === 0) return `${years} yr${years === 1 ? '' : 's'}`;
  return `${years} yr${years === 1 ? '' : 's'} ${remMonths} mo${remMonths === 1 ? '' : 's'}`;
}

export interface MonthGridCell {
  iso: string;
  dayNum: number;
  inCurrentMonth: boolean;
  isWeekend: boolean;
}

export function getMonthGridDates(year: number, monthIndex: number): MonthGridCell[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startOffset = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;

  const cells: MonthGridCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(year, monthIndex, 1 - startOffset + i);
    const dayOfWeek = d.getDay();
    cells.push({
      iso: toISODate(d),
      dayNum: d.getDate(),
      inCurrentMonth: d.getMonth() === monthIndex,
      isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
    });
  }
  return cells;
}

export function isDateInRange(iso: string, startIso: string, endIso: string): boolean {
  return iso >= startIso && iso <= endIso;
}

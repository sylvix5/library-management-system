const MS_PER_DAY = 1000 * 60 * 60 * 24;

export function calculateFine(
  dueDate: Date | string | null | undefined,
  returnDate: Date | string | null | undefined = new Date(),
  ratePerDay = 1,
): number {
  if (!dueDate || !returnDate || ratePerDay <= 0) {
    return 0;
  }

  const due = new Date(dueDate);
  const returned = new Date(returnDate);

  if (Number.isNaN(due.getTime()) || Number.isNaN(returned.getTime())) {
    return 0;
  }

  const diffMs = returned.getTime() - due.getTime();
  if (diffMs <= 0) {
    return 0;
  }

  const overdueDays = Math.ceil(diffMs / MS_PER_DAY);
  const total = overdueDays * ratePerDay;
  return Number(total.toFixed(2));
}
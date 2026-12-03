import { calculateFine } from './fine-calculator.js';

describe('calculateFine', () => {
  it('returns 0 when returned on or before the due date', () => {
    const dueDate = new Date('2026-12-10T17:00:00.000Z');
    const onTimeReturn = new Date('2026-12-10T12:00:00.000Z');

    expect(calculateFine(dueDate, onTimeReturn, 50)).toBe(0);
  });

  it('computes fine by rounding up overdue days times ratePerDay on late return', () => {
    const dueDate = new Date('2026-12-10T12:00:00.000Z');
    const lateReturn = new Date('2026-12-12T15:00:00.000Z'); // ~2.125 days -> 3 days

    expect(calculateFine(dueDate, lateReturn, 25)).toBe(75);
  });
});
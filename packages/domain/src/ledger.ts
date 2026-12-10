// How an Entry's points split into its ledger rows: one integer share per
// fulfilled Participation, by largest remainder in roster order, so 100 points
// across three is 34, 33, 33 and the shares always add back up to the whole
// (docs/adr/0003-integer-per-participation-award-split.md).

// The largest Adjustment either way, in points.
export const ADJUSTMENT_AMOUNT_MAX = 10_000;
// The longest Adjustment or Reversal reason, trimmed, in characters.
export const ADJUSTMENT_REASON_MAX = 200;

export type AdjustmentIssues = { amount: "invalidAmount" | null; reason: "invalidReason" | null };

/**
 * Why a form's typed Adjustment is refused, field by field, as `postAdjustment`
 * and `reverseAdjustment` refuse it; each null when it passes. The amount is
 * an optional sign and digits, so "1e3", "0x10" and "5." never pass for whole
 * numbers; a Reversal passes no amount. Both are checked trimmed.
 */
export function adjustmentIssues({
  amount,
  reason,
}: {
  amount?: string;
  reason: string;
}): AdjustmentIssues {
  const points =
    amount !== undefined && /^[+-]?\d+$/.test(amount.trim()) ? Number(amount) : Number.NaN;
  const trimmed = reason.trim();
  return {
    amount:
      amount === undefined || (points !== 0 && Math.abs(points) <= ADJUSTMENT_AMOUNT_MAX)
        ? null
        : "invalidAmount",
    reason: trimmed === "" || trimmed.length > ADJUSTMENT_REASON_MAX ? "invalidReason" : null,
  };
}

/**
 * Splits `points` into `count` integer shares, the first `|points| % count` of
 * them one larger in magnitude. A negative total splits the same way with every
 * share negated; a share that comes out zero is 0, never -0.
 */
export function splitAward(points: number, count: number): number[] {
  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`cannot split an award across ${count} recipients`);
  }
  if (!Number.isInteger(points)) throw new Error(`cannot split ${points} points`);

  const sign = Math.sign(points);
  const magnitude = Math.abs(points);
  const base = Math.floor(magnitude / count);
  const remainder = magnitude - base * count;

  return Array.from({ length: count }, (_, i) => sign * (base + (i < remainder ? 1 : 0)) || 0);
}

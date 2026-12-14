import { getLocale } from "@urban-legends/i18n";

/** A signed amount in the app's locale: "+20", "-5". Ledger amounts are never zero. */
export function signedAmount(amount: number): string {
  return new Intl.NumberFormat(getLocale(), { signDisplay: "exceptZero" }).format(amount);
}

/**
 * An Entry's face (docs/design/components.md#domain-components): what it earned and its Tier,
 * "+20 · Urban Sports", or the Tier alone until it is approved.
 */
export function entryTitle({
  points,
  tierLabel,
}: {
  points?: number | undefined;
  tierLabel: string;
}): string {
  return points === undefined ? tierLabel : `${signedAmount(points)} · ${tierLabel}`;
}

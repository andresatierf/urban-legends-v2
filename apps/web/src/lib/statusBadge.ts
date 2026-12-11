import { statusBadge as status } from "@urban-legends/domain";

// The tone and words are the domain's (docs/design/components.md#badge), shared with mobile; this
// only shapes them as web Badge props.

/** A status Badge's props, `<Badge {...statusBadge("entry", entry.status)} />`: its tone and translated label. */
export function statusBadge<S extends Parameters<typeof status>[0]>(
  subject: S,
  value: Parameters<typeof status<S>>[1],
): { tone: ReturnType<typeof status>["tone"]; children: string } {
  const { tone, label } = status(subject, value);
  return { tone, children: label };
}

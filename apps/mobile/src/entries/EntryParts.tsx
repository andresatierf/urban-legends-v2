import type { EntryRosterMember, EntryStatus } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { BadgeTone } from "../components/Badge";
import { UserIdentity } from "../components/UserIdentity";

/** Each Entry status's translated label. The reads never return a deleted Entry. */
export const ENTRY_STATUS_LABEL: Record<EntryStatus, () => string> = {
  incomplete: m["entry.status.incomplete"],
  pending: m["entry.status.pending"],
  approved: m["entry.status.approved"],
  rejected: m["entry.status.rejected"],
  deleted: m["entry.status.deleted"],
};

/**
 * Each Entry status's Badge tone (docs/design/components.md#badge): incomplete
 * needs a part from the team, pending waits on a Reviewer.
 */
export const ENTRY_STATUS_TONE: Record<EntryStatus, BadgeTone> = {
  incomplete: "warning",
  pending: "info",
  approved: "success",
  rejected: "danger",
  deleted: "neutral",
};

/**
 * One roster member with whether their Participation is fulfilled. `children`
 * goes under the mark, for the Entry screen's Evidence thumbnails.
 */
export function RosterMark({
  member,
  children,
}: {
  member: EntryRosterMember;
  children?: ReactNode;
}) {
  return (
    <View testID={`fulfilment-${member.userId}`} className="gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <UserIdentity user={member.user} />
        <Text
          className={`font-sans text-body font-regular ${member.fulfilled ? "text-primary" : "text-muted-foreground"}`}
        >
          {member.fulfilled ? m["entry.fulfilled"]() : m["entry.waiting"]()}
        </Text>
      </View>
      {children}
    </View>
  );
}

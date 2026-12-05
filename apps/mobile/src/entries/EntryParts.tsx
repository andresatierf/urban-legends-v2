import type { DeletedUser } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { UserIdentity } from "../components/UserIdentity";

export type EntryStatus = "incomplete" | "pending" | "approved" | "rejected" | "deleted";

/** Each Entry status's translated label. The reads never return a deleted Entry. */
export const ENTRY_STATUS_LABEL: Record<EntryStatus, () => string> = {
  incomplete: m["entries.status.incomplete"],
  pending: m["entries.status.pending"],
  approved: m["entries.status.approved"],
  rejected: m["entries.status.rejected"],
  deleted: m["entries.status.deleted"],
};

type RosterMember = {
  userId: string;
  user: DeletedUser | { displayName: string; imageUrl?: string | undefined };
  fulfilled: boolean;
};

/**
 * One roster member with whether their Participation is fulfilled. `children`
 * goes under the mark, for the Entry screen's Evidence thumbnails.
 */
export function RosterMark({ member, children }: { member: RosterMember; children?: ReactNode }) {
  return (
    <View testID={`fulfilment-${member.userId}`} className="gap-2">
      <View className="flex-row items-center justify-between gap-3">
        <UserIdentity user={member.user} />
        <Text className={`font-sans text-sm ${member.fulfilled ? "text-primary" : "text-muted-foreground"}`}>
          {member.fulfilled ? m["entries.fulfilled"]() : m["entries.waiting"]()}
        </Text>
      </View>
      {children}
    </View>
  );
}

import type { EntryRosterMember } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Text, View } from "react-native";
import { UserIdentity } from "../components/UserIdentity";
import { displayName } from "./EntryFields";

/**
 * The Entry screen's Roster: each row only the person and whether their part
 * is in, as muted text (docs/design/screens.md#detail-pages-one-column). A row
 * is one screen-reader stop, "Casey, Fulfilled"; the viewer's reads "(you)".
 */
export function EntryRoster({
  participations,
  viewerId,
}: {
  participations: readonly EntryRosterMember[];
  viewerId: string;
}) {
  return (
    <View className="border-t border-border">
      {participations.map((member) => {
        const name = displayName(member.user);
        const who = member.userId === viewerId ? m["entry.you"]({ name }) : name;
        const state = member.fulfilled ? m["entry.fulfilled"]() : m["entry.waitingForPart"]();
        return (
          <View
            key={member.userId}
            accessible
            aria-label={m["detail.fact"]({ label: who, value: state })}
            className="min-h-12 flex-row flex-wrap items-center gap-x-3 gap-y-1 border-b border-border py-2"
          >
            <View className="shrink">
              <UserIdentity user={member.user} />
            </View>
            <Text className="ml-auto font-sans text-body font-regular text-muted-foreground">
              {state}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

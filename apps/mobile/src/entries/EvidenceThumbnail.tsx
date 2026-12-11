import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Link } from "expo-router";
import { Image, Pressable, Text, View } from "react-native";

/** One thumbnail's Evidence, its accessible name and, on detail pages, its owner as a caption. */
type EvidenceItem = { evidenceId: Id<"evidence">; label: string; caption?: string };

/** One grid of Evidence thumbnails, each opening the viewer; nothing when there is none. */
export function EvidenceGrid({ items }: { items: readonly EvidenceItem[] }) {
  if (items.length === 0) return null;

  return (
    <View className="flex-row flex-wrap gap-3">
      {items.map((item) => (
        <EvidenceThumbnail key={item.evidenceId} {...item} />
      ))}
    </View>
  );
}

/** A row of Evidence thumbnails with no owner, numbered from 1. */
export function EvidenceStrip({
  evidenceIds,
}: {
  evidenceIds: readonly Id<"evidence">[] | undefined;
}) {
  return (
    <EvidenceGrid
      items={(evidenceIds ?? []).map((evidenceId, index) => ({
        evidenceId,
        label: m["entry.openEvidence"]({ index: index + 1 }),
      }))}
    />
  );
}

/**
 * One item of Evidence, an Entry's or a MissionClaim's, as one link stop
 * (docs/design/components.md#domain-components). A gone object (null url)
 * still opens the viewer, so it can say so.
 */
function EvidenceThumbnail({ evidenceId, label, caption }: EvidenceItem) {
  const url = useQuery(api.evidence.url, { evidenceId });
  return (
    <Link href={{ pathname: "/evidence/[evidenceId]", params: { evidenceId } }} asChild>
      <Pressable role="link" aria-label={label} className="min-h-12 w-24 gap-1">
        <View className="size-24 overflow-hidden rounded-lg border border-border bg-muted">
          {typeof url === "string" && <Image source={{ uri: url }} className="size-24" />}
        </View>
        {caption !== undefined && (
          <Text className="font-sans text-caption font-regular text-muted-foreground">
            {caption}
          </Text>
        )}
      </Pressable>
    </Link>
  );
}

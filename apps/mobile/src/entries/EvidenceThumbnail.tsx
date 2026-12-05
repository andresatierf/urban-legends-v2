import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { Link } from "expo-router";
import { Image, Pressable } from "react-native";

/**
 * One item of Evidence, an Entry's or a MissionClaim's, opening the viewer. A
 * gone object (null url) still opens it, so the viewer can say so.
 */
export function EvidenceThumbnail({ evidenceId, index }: { evidenceId: Id<"evidence">; index: number }) {
  const url = useQuery(api.evidence.url, { evidenceId });
  return (
    <Link href={{ pathname: "/evidence/[evidenceId]", params: { evidenceId } }} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={m["entry.openEvidence"]({ index })}
        className="size-20 overflow-hidden rounded-md bg-muted"
      >
        {typeof url === "string" && <Image source={{ uri: url }} className="size-20" />}
      </Pressable>
    </Link>
  );
}

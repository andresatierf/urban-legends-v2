import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { m } from "@urban-legends/i18n";
import { useQuery } from "convex/react";
import { useLocalSearchParams } from "expo-router";
import { Image, Text, View } from "react-native";
import { Loading } from "../../../components/Loading";

// One item of Evidence, full size. evidence.url refuses anyone without
// viewEvidence on the owner's Team, which useQuery throws to the (app)
// ErrorBoundary; a null url means the stored object is gone.
export default function EvidenceViewer() {
  const { evidenceId } = useLocalSearchParams<{ evidenceId: string }>();
  const url = useQuery(api.evidence.url, { evidenceId: evidenceId as Id<"evidence"> });

  if (url === undefined) return <Loading />;
  return (
    <View className="flex-1 items-center justify-center bg-background p-6">
      {url === null ? (
        <Text className="text-center font-sans font-regular text-muted-foreground">
          {m["entry.evidenceGone"]()}
        </Text>
      ) : (
        <Image
          accessible
          role="img"
          aria-label={m["entry.evidence"]()}
          source={{ uri: url }}
          resizeMode="contain"
          className="size-full"
        />
      )}
    </View>
  );
}

import { ConvexProvider, ConvexReactClient, useQuery } from "convex/react";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { StatusBar } from "expo-status-bar";
import { Text, View } from "react-native";
import { I18nProvider } from "./src/i18n/I18nProvider";
import { ThemeProvider } from "./src/theme/ThemeProvider";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL ?? "", {
  unsavedChangesWarning: false,
});

function Competitions() {
  const competitions = useQuery(api.competitions.list);
  if (competitions === undefined) return <Text className="font-sans text-muted-foreground">{m["common.loading"]()}</Text>;
  if (competitions.length === 0) return <Text className="font-sans text-muted-foreground">{m["competition.listEmpty"]()}</Text>;
  return (
    <>
      <Text className="font-sans text-muted-foreground">{m["competition.count"]({ count: competitions.length })}</Text>
      <View className="rounded-lg border border-border bg-card p-4">
        {competitions.map((c) => (
          <Text key={c._id} className="font-sans text-card-foreground">
            {c.name} · {c.status}
          </Text>
        ))}
      </View>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <ConvexProvider client={convex}>
          <View className="flex-1 items-center justify-center gap-2 bg-background p-4">
            <Text className="font-heading text-2xl font-semibold text-foreground">{m["common.appName"]()}</Text>
            <Competitions />
            <StatusBar style="auto" />
          </View>
        </ConvexProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}

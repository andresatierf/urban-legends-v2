import { ConvexProvider, ConvexReactClient, useQuery } from "convex/react";
import { api } from "@urban-legends/backend/api";
import { m, type Locale } from "@urban-legends/i18n";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

const convex = new ConvexReactClient(process.env.EXPO_PUBLIC_CONVEX_URL ?? "", {
  unsavedChangesWarning: false,
});

function Competitions() {
  const competitions = useQuery(api.competitions.list);
  if (competitions === undefined) return <Text>Loading…</Text>;
  if (competitions.length === 0) return <Text>No competitions yet.</Text>;
  return (
    <>
      {competitions.map((c) => (
        <Text key={c._id}>
          {c.name} · {c.status}
        </Text>
      ))}
    </>
  );
}

// Spike #55: prove the shared catalogue renders on Hermes, including a pt plural
// that can only work once the Intl.PluralRules polyfill in index.ts has loaded.
function I18nProbe() {
  const rows: Array<[Locale, number]> = [
    ["en", 1],
    ["en", 4],
    ["pt", 1],
    ["pt", 4],
  ];
  return (
    <>
      <Text>{m.pushEntryApproved({ mission: "Rooftop" }, { locale: "pt" })}</Text>
      {rows.map(([locale, count]) => (
        <Text key={`${locale}-${count}`}>
          {locale}: {m.teamMemberCount({ count }, { locale })}
        </Text>
      ))}
      <Text>typeof Intl.PluralRules: {typeof Intl.PluralRules}</Text>
    </>
  );
}

export default function App() {
  return (
    <ConvexProvider client={convex}>
      <View style={styles.container}>
        <Text style={styles.title}>{m.appName()}</Text>
        <I18nProbe />
        <Competitions />
        <StatusBar style="auto" />
      </View>
    </ConvexProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", gap: 8 },
  title: { fontSize: 24, fontWeight: "600" },
});

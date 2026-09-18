import { ConvexProvider, ConvexReactClient, useQuery } from "convex/react";
import { api } from "@urban-legends/backend/api";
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

export default function App() {
  return (
    <ConvexProvider client={convex}>
      <View style={styles.container}>
        <Text style={styles.title}>Urban Legends</Text>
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

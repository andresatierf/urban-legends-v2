import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "@urban-legends/backend/api";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const competitions = useQuery(api.competitions.list);
  return (
    <main style={{ fontFamily: "system-ui", padding: 24 }}>
      <h1>Urban Legends</h1>
      {competitions === undefined ? (
        <p>Loading…</p>
      ) : competitions.length === 0 ? (
        <p>No competitions yet.</p>
      ) : (
        <ul>
          {competitions.map((c) => (
            <li key={c._id}>
              {c.name} · {c.status}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

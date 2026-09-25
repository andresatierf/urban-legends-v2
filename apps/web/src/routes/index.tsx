import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { api } from "@urban-legends/backend/api";
import { m } from "@urban-legends/i18n";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const competitions = useQuery(api.competitions.list);
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["common.appName"]()}</h1>
        <p className="text-muted-foreground">{m["competition.listTitle"]()}</p>
      </header>

      {competitions === undefined ? (
        <p className="text-muted-foreground">{m["common.loading"]()}</p>
      ) : competitions.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>{m["competition.emptyTitle"]()}</CardTitle>
            <CardDescription>{m["competition.emptyDescription"]()}</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {competitions.map((c) => (
            <li key={c._id}>
              <Card>
                <CardHeader>
                  <CardTitle>{c.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <Badge variant={c.status === "active" ? "default" : "secondary"}>{c.status}</Badge>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

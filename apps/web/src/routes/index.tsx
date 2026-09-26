import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">{m["common.appName"]()}</h1>
        <p className="text-muted-foreground">{m["competition.listTitle"]()}</p>
      </header>
    </main>
  );
}

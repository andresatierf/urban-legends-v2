import { createFileRoute } from "@tanstack/react-router";
import { m } from "@urban-legends/i18n";

export const Route = createFileRoute("/account-deleted")({
  component: AccountDeleted,
});

// Public: the gate sends a deleted User here, then signs them out of Clerk.
function AccountDeleted() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-2 p-6">
      <h1 className="font-heading text-2xl font-semibold tracking-tight">
        {m["session.accountDeletedTitle"]()}
      </h1>
      <p className="text-muted-foreground">{m["session.accountDeletedBody"]()}</p>
    </main>
  );
}

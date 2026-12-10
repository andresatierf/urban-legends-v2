import type { DeletedUser } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { UserRound } from "lucide-react";
import { cn } from "~/lib/utils";

type Props = {
  user: DeletedUser | { displayName: string; imageUrl?: string | undefined };
  /** Off for an avatar alone; the name then stays as its accessible label. */
  showName?: boolean;
};

/** The name a User is shown by: the translated label for a Deleted User. */
export function userName(user: Props["user"]): string {
  return "deleted" in user ? m["user.deleted"]() : user.displayName;
}

/**
 * A User's avatar and name, wherever one is shown. A Deleted User gets a neutral
 * glyph and the translated label, never an initial of the placeholder.
 */
export function UserIdentity({ user, showName = true }: Props) {
  const name = userName(user);

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar user={user} />
      <span className={cn("truncate", !showName && "sr-only")}>{name}</span>
    </span>
  );
}

function Avatar({ user }: Pick<Props, "user">) {
  const circle =
    "inline-flex size-7 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground";

  if ("deleted" in user) {
    return (
      <span className={circle} aria-hidden="true">
        <UserRound className="size-4" />
      </span>
    );
  }
  if (user.imageUrl !== undefined)
    return <img src={user.imageUrl} alt="" className={cn(circle, "object-cover")} />;
  return (
    <span className={cn(circle, "text-caption font-semibold")} aria-hidden="true">
      {user.displayName.trim().charAt(0).toUpperCase()}
    </span>
  );
}

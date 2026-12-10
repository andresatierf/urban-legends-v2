import type { DeletedUser } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { UserRound } from "lucide-react";
import { cn } from "~/lib/utils";

type Props = {
  user: DeletedUser | { displayName: string; imageUrl?: string | undefined };
  /** Off for an avatar alone; the name then stays as its accessible label. */
  showName?: boolean;
  /** `large` (32px) in the header and on Profile; rows use the 24px default. */
  size?: "row" | "large";
};

/** The name a User is shown by: the translated label for a Deleted User. */
export function userName(user: Props["user"]): string {
  return "deleted" in user ? m["user.deleted"]() : user.displayName;
}

/**
 * docs/design/components.md#avatar-inside-useridentity: a User's avatar and
 * name, wherever one is shown. The name shrinks and wraps, never truncates. A
 * Deleted User gets a neutral glyph and the translated label, never an initial
 * of the placeholder.
 */
export function UserIdentity({ user, showName = true, size = "row" }: Props) {
  const name = userName(user);

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar user={user} size={size} />
      <span className={cn("min-w-0 break-words", !showName && "sr-only")}>{name}</span>
    </span>
  );
}

function Avatar({ user, size }: Pick<Props, "user"> & { size: "row" | "large" }) {
  const circle = cn(
    "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground",
    size === "row" ? "size-6" : "size-8",
  );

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

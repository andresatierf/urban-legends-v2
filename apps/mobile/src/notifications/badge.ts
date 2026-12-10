/** The Inbox bell's badge: none while loading or at zero, and a capped count is only a floor. */
export function unreadBadge(
  unread: { count: number; capped: boolean } | undefined,
): string | undefined {
  if (unread === undefined || unread.count === 0) return undefined;
  return unread.capped ? "99+" : String(unread.count);
}

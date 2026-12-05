// A Ledger row's `href` is relative to its Competition and names no client
// route. `entries/<entryId>` is the Entry's detail and
// `missions/<missionId>/claims/<claimId>` the MissionClaim's; any other target
// is undefined, so the row shows its label unlinked rather than a broken link.
const TARGETS = [/^entries\/[^/]+$/, /^missions\/[^/]+\/claims\/[^/]+$/];

/** The web path a Ledger row's `href` opens in Competition `competitionId`, if any. */
export function ledgerTarget(competitionId: string, href: string | undefined): string | undefined {
  if (href === undefined || !TARGETS.some((target) => target.test(href))) return undefined;
  return `/c/${competitionId}/${href}`;
}

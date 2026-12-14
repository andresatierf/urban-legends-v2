import { m } from "@urban-legends/i18n";
import type { LatestTotal } from "./pointsSummary";

/**
 * The chart's equivalent for screen readers: each live Team's latest total as
 * a semantic table, in Standings order. Visually hidden, since sighted users
 * read the same totals off the lines' ends.
 */
export function LatestTotalsTable({ rows }: { rows: readonly LatestTotal[] }) {
  return (
    <table className="sr-only">
      <caption>{m["standings.history.latestTotals"]()}</caption>
      <thead>
        <tr>
          <th scope="col">{m["standings.history.latestTotalsTeam"]()}</th>
          <th scope="col">{m["standings.history.latestTotalsTotal"]()}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ teamId, name, total }) => (
          <tr key={teamId}>
            <th scope="row">{name}</th>
            <td>{total}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

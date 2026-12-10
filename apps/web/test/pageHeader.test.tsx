import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { PageHeader } from "~/components/PageHeader";
import { type CompetitionScope, CompetitionScopeContext } from "~/lib/competitionScope";

const scope = { competition: { name: "Lisbon 2026" } } as CompetitionScope;

test("the page heading is the route-change focus target, and the title names page and Competition", () => {
  render(
    <CompetitionScopeContext.Provider value={scope}>
      <PageHeader title="Standings" meta="Live" />
    </CompetitionScopeContext.Provider>,
  );

  const heading = screen.getByRole("heading", { level: 1, name: "Standings" });
  expect(heading.getAttribute("tabindex")).toBe("-1");
  expect(screen.getByText("Live")).toBeTruthy();
  expect(document.title).toBe("Standings · Lisbon 2026 · Urban Legends");
});

test("a Competition's own page is titled by the Competition alone", () => {
  render(
    <CompetitionScopeContext.Provider value={scope}>
      <PageHeader title="Lisbon 2026" />
    </CompetitionScopeContext.Provider>,
  );

  expect(document.title).toBe("Lisbon 2026 · Urban Legends");
});

test("outside a Competition the title names the page alone", () => {
  render(<PageHeader title="Inbox" />);

  expect(document.title).toBe("Inbox · Urban Legends");
});

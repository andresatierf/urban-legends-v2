import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { ShowMore } from "~/components/ShowMore";
import { StatusLine } from "~/components/StatusLine";

// A list of `total` named rows shown three at a time, as a page's query limit grows.
function Paged({ total }: { total: number }) {
  const [limit, setLimit] = useState(3);
  const shown = Math.min(limit, total);
  return (
    <StatusLine>
      <ShowMore shown={shown} hasMore={shown < total} onShowMore={() => setLimit((l) => l + 3)}>
        <ul>
          {Array.from({ length: shown }, (_, i) => (
            <li key={i}>
              <a href={`#row-${i + 1}`}>Row {i + 1}</a>
            </li>
          ))}
        </ul>
      </ShowMore>
    </StatusLine>
  );
}

test("showing more moves focus to the first new row and announces how many were added", async () => {
  render(<Paged total={5} />);

  fireEvent.click(screen.getByRole("button", { name: "Show more" }));

  await waitFor(() =>
    expect(document.activeElement).toBe(screen.getByRole("link", { name: "Row 4" })),
  );
  expect(await screen.findByRole("status")).toHaveProperty("textContent", "2 more shown");
});

test("once nothing is left, the button becomes an All N shown line", async () => {
  render(<Paged total={5} />);

  fireEvent.click(screen.getByRole("button", { name: "Show more" }));

  expect(await screen.findByText("All 5 shown")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
});

test("a list that never had more shows neither the button nor the line", () => {
  render(<Paged total={2} />);

  expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
  expect(screen.queryByText(/shown/)).toBeNull();
});

import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { XIcon } from "lucide-react";
import { Button } from "~/components/ui/button";
import { IconButton } from "~/components/ui/icon-button";
import { Loading } from "~/components/ui/spinner";

// Primitive behaviour the e2e specs can't reach cheaply (docs/design/components.md#primitives).

afterEach(() => {
  vi.useRealTimers();
});

test("a pending Button keeps its name, is busy and can't be pressed again", () => {
  const onClick = vi.fn();
  render(
    <Button pending onClick={onClick}>
      Save
    </Button>,
  );

  const button = screen.getByRole("button", { name: "Save" });
  expect(button.getAttribute("aria-busy")).toBe("true");
  expect((button as HTMLButtonElement).disabled).toBe(true);
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
});

test("Loading shows nothing at first, then one status after ~300ms", () => {
  vi.useFakeTimers();
  render(<Loading />);

  expect(screen.queryByRole("status")).toBeNull();
  act(() => {
    vi.advanceTimersByTime(299);
  });
  expect(screen.queryByRole("status")).toBeNull();
  act(() => {
    vi.advanceTimersByTime(1);
  });
  expect(screen.getByRole("status").textContent).toBe("Loading…");
});

test("an IconButton is named by its label, and its Tooltip shows the same label", async () => {
  render(<IconButton label="Close" icon={<XIcon />} />);

  const button = screen.getByRole("button", { name: "Close" });
  fireEvent.mouseEnter(button);
  fireEvent.mouseMove(button);
  fireEvent.focus(button);
  expect(await screen.findByText("Close")).toBeTruthy();
});

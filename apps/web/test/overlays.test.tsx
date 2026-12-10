import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { ConvexError } from "convex/values";
import { useState } from "react";
import { toast } from "sonner";
import { afterEach, describe, expect, test } from "vitest";
import { ConfirmDialog } from "~/components/ConfirmDialog";
import { Dialog, DialogActions } from "~/components/ui/dialog";
import { Toaster } from "~/components/ui/sonner";

// The overlay focus contract (docs/design/accessibility-web.md#dialogs) at the
// primitive seam: what e2e can't reach cheaply, such as a refusal inside a
// ConfirmDialog or an opener that is gone by the time the dialog closes.

function Confirming({ onConfirm }: { onConfirm: () => Promise<unknown> }) {
  const [open, setOpen] = useState(false);
  return (
    <main>
      <h1>Team</h1>
      <button type="button" onClick={() => setOpen(true)}>
        Leave team
      </button>
      <ConfirmDialog
        open={open}
        title="Leave Alpha?"
        body="You can ask to join again."
        confirmLabel="Leave team"
        onConfirm={onConfirm}
        onClose={() => setOpen(false)}
      />
    </main>
  );
}

async function openConfirm(onConfirm: () => Promise<unknown>) {
  render(<Confirming onConfirm={onConfirm} />);
  const opener = screen.getByRole("button", { name: "Leave team" });
  opener.focus();
  fireEvent.click(opener);
  return { opener, dialog: within(await screen.findByRole("alertdialog")) };
}

describe("ConfirmDialog", () => {
  test("puts Cancel first and focuses it", async () => {
    const { dialog } = await openConfirm(async () => {});

    const buttons = dialog.getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Cancel", "Leave team"]);
    await waitFor(() => expect(document.activeElement).toBe(buttons[0]));
  });

  test("a refusal shows inside it, takes focus, and the dialog stays open", async () => {
    const { dialog } = await openConfirm(async () => {
      throw new ConvexError({ code: "competitionEnded" });
    });

    fireEvent.click(dialog.getByRole("button", { name: "Leave team" }));

    const alert = await dialog.findByRole("alert");
    expect(alert.textContent).toBe("This competition has ended and can't be changed.");
    await waitFor(() => expect(document.activeElement).toBe(alert));
    expect(screen.getByRole("alertdialog")).toBeTruthy();
  });

  test("closes once the write goes through and returns focus to its opener", async () => {
    const { opener, dialog } = await openConfirm(async () => {});

    await act(async () => {
      fireEvent.click(dialog.getByRole("button", { name: "Leave team" }));
    });

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  test("Esc closes it", async () => {
    const { opener } = await openConfirm(async () => {});

    fireEvent.keyDown(document.activeElement!, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });
});

// A Team page whose "Rename" row can disappear while its dialog is open.
function Renaming({ removeOpener = false }: { removeOpener?: boolean }) {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(true);
  return (
    <main>
      <h1>Team</h1>
      {shown && (
        <button type="button" onClick={() => setOpen(true)}>
          Rename
        </button>
      )}
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next && removeOpener) setShown(false);
        }}
        title="Rename team"
      >
        <form className="flex flex-col gap-4">
          <label>
            Name
            <input name="name" />
          </label>
          <DialogActions submit="Save" pending={false} />
        </form>
      </Dialog>
    </main>
  );
}

async function openRename(removeOpener = false) {
  render(<Renaming removeOpener={removeOpener} />);
  const opener = screen.getByRole("button", { name: "Rename" });
  opener.focus();
  fireEvent.click(opener);
  return { opener, dialog: within(await screen.findByRole("dialog", { name: "Rename team" })) };
}

describe("Dialog", () => {
  test("focuses its first field", async () => {
    const { dialog } = await openRename();

    await waitFor(() => expect(document.activeElement).toBe(dialog.getByLabelText("Name")));
  });

  test("Esc closes it and focus returns to its opener", async () => {
    const { opener } = await openRename();

    fireEvent.keyDown(document.activeElement!, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  test("Cancel closes it", async () => {
    const { dialog } = await openRename();

    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  test("with its opener gone, focus goes to the page heading, never <body>", async () => {
    await openRename(true);

    fireEvent.keyDown(document.activeElement!, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("heading", { level: 1 })),
    );
  });

  test("a click outside closes it while nothing is typed", async () => {
    await openRename();

    fireEvent.pointerDown(document.body);
    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body);

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  test("a click outside keeps it open once something is typed", async () => {
    const { dialog } = await openRename();
    fireEvent.change(dialog.getByLabelText("Name"), { target: { value: "Owls" } });

    fireEvent.pointerDown(document.body);
    fireEvent.mouseDown(document.body);
    fireEvent.click(document.body);

    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(screen.getByRole("dialog", { name: "Rename team" })).toBeTruthy();
    expect((dialog.getByLabelText("Name") as HTMLInputElement).value).toBe("Owls");
  });
});

describe("Toaster", () => {
  afterEach(() => {
    toast.dismiss();
  });

  test("names its region in the UI's language, with no hotkey in the name", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Entry approved.");
    });

    expect(await screen.findByText("Entry approved.")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Notifications" })).toBeTruthy();
  });

  test("Alt+T does nothing: focus stays where it was", async () => {
    render(
      <>
        <button type="button">Save</button>
        <Toaster />
      </>,
    );
    act(() => {
      toast.success("Details saved.");
    });
    await screen.findByText("Details saved.");
    const save = screen.getByRole("button", { name: "Save" });
    save.focus();

    fireEvent.keyDown(document, { key: "t", code: "KeyT", altKey: true });

    expect(document.activeElement).toBe(save);
    expect(document.querySelector("[data-sonner-toaster][data-expanded='true']")).toBeNull();
  });

  test("carries no close button", async () => {
    render(<Toaster />);
    act(() => {
      toast.success("Entry approved.");
    });

    await screen.findByText("Entry approved.");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { EvidencePicker, type PickedImage } from "~/components/entries/EvidencePicker";

function Picker() {
  const [value, setValue] = useState<PickedImage[]>([]);
  return <EvidencePicker value={value} onChange={setValue} />;
}

const created = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:stairs");
const revoked = vi.spyOn(URL, "revokeObjectURL");
afterEach(() => vi.clearAllMocks());

test("a picked image previews through an object URL, released when it is removed", () => {
  render(<Picker />);
  const file = new File(["x"], "stairs.jpg", { type: "image/jpeg" });
  fireEvent.change(screen.getByLabelText(/evidence/i), { target: { files: [file] } });

  expect(screen.getByRole("img", { name: "stairs.jpg" }).getAttribute("src")).toBe("blob:stairs");
  expect(created).toHaveBeenCalledWith(file);

  fireEvent.click(screen.getByRole("button", { name: /stairs\.jpg/ }));
  expect(screen.queryByRole("img", { name: "stairs.jpg" })).toBeNull();
  expect(revoked).toHaveBeenLastCalledWith("blob:stairs");
});

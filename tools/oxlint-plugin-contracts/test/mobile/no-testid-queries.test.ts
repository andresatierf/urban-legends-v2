import { testRule } from "../../src/harness.ts";
import mobile from "../../src/mobile.ts";

testRule("no-testid-queries", mobile.rules["no-testid-queries"]!, {
  valid: [
    `screen.getByRole("button", { name: "Claim" });`,
    `within(row).getByText("Pending");`,
    `<View testID="team-card" />`,
  ],
  invalid: [
    { code: `screen.getByTestId("team-card");`, errors: [{ messageId: "byRole" }] },
    { code: `await screen.findAllByTestId("row");`, errors: [{ messageId: "byRole" }] },
    { code: `queryByTestId("row");`, errors: [{ messageId: "byRole" }] },
  ],
});

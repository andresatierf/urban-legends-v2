import { testRule } from "../../src/harness.ts";
import web from "../../src/web.ts";

testRule("no-disabled-submit", web.rules["no-disabled-submit"]!, {
  valid: [
    // Submit stays enabled, so it can focus the first invalid field.
    `<Button type="submit">Save</Button>`,
    // Natively disabled only while its request is in flight.
    `<Button type="submit" disabled={pending}>Save</Button>`,
    `<button type="submit" disabled={isPending}>Save</button>`,
    `<Button type="submit" disabled={state.pending}>Save</Button>`,
    // Not a submit button: a disabled-with-reason control is a different contract.
    `<Button type="button" disabled={locked}>Move up</Button>`,
    `<Button disabled={label === ""}>Add</Button>`,
  ],
  invalid: [
    {
      code: `<Button type="submit" disabled={issues.length > 0}>Save</Button>`,
      errors: [{ messageId: "disabledSubmit" }],
    },
    {
      code: `<Button type="submit" disabled={pending || chosen === undefined}>Send</Button>`,
      errors: [{ messageId: "disabledSubmit" }],
    },
    {
      code: `<button type="submit" disabled>Save</button>`,
      errors: [{ messageId: "disabledSubmit" }],
    },
    {
      code: `<Button type={"submit"} disabled={submitDisabled}>Save</Button>`,
      errors: [{ messageId: "disabledSubmit" }],
    },
  ],
});

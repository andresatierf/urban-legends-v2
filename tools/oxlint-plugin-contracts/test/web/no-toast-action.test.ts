import { testRule } from "../../src/harness.ts";
import web from "../../src/web.ts";

testRule("no-toast-action", web.rules["no-toast-action"]!, {
  valid: [
    'toast.success("Entry approved.");',
    'toast("Saved.", { description: "Version 3" });',
    'toast.info("Moved.", { duration: 4000 });',
    "notify({ action: undo });",
    "other.success('x', { action: undo });",
  ],
  invalid: [
    {
      code: 'toast("Removed.", { action: { label: "Undo", onClick: undo } });',
      errors: [{ messageId: "noAction" }],
    },
    {
      code: 'toast.success("Removed.", { cancel: { label: "Dismiss", onClick: close } });',
      errors: [{ messageId: "noAction" }],
    },
    {
      code: 'toast.info("Moved.", { duration: 4000, "action": button });',
      errors: [{ messageId: "noAction" }],
    },
  ],
});

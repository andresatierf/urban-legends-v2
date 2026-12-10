import { testRule } from "../../src/harness.ts";
import web from "../../src/web.ts";

testRule("no-error-toast", web.rules["no-error-toast"]!, {
  valid: [
    'toast.success("Entry approved.");',
    'toast.info("Moved.");',
    'toast("Saved.");',
    "setError(refusalMessage(error));",
    "logger.error(error);",
  ],
  invalid: [
    { code: "toast.error(refusalMessage(error));", errors: [{ messageId: "noErrorToast" }] },
    { code: 'toast.warning("Careful.");', errors: [{ messageId: "noErrorToast" }] },
    { code: "promise.catch(toast.error);", errors: [{ messageId: "noErrorToast" }] },
  ],
});

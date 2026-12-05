import { refusalMessage } from "@urban-legends/domain";
import { toast } from "sonner";

export { refusalCode, refusalMessage } from "@urban-legends/domain";

/** Shows a refused write as a toast: the refusal convention for a control with no field of its own. */
export function toastRefusal(error: unknown): void {
  toast.error(refusalMessage(error));
}

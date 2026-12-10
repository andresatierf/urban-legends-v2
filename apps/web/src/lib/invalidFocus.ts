import { type RefObject, useEffect, useRef, useState } from "react";

// On submit with errors, focus moves to the first invalid field
// (docs/design/accessibility-web.md#forms). A Field marks its control
// `aria-invalid`; a group (RadioGroup, CheckboxGroup) is not focusable itself,
// so its tab stop takes the focus instead.

const TABBABLE =
  'input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

function focusFirstInvalid(root: HTMLElement | null) {
  const invalid = root?.querySelector<HTMLElement>('[aria-invalid="true"]');
  if (!invalid) return;
  const target = invalid.matches(TABBABLE) ? invalid : invalid.querySelector<HTMLElement>(TABBABLE);
  (target ?? invalid).focus();
}

/**
 * A ref for the form, and a request to focus its first invalid field once the
 * errors just set have rendered. Call it from the submit handler after setting
 * them; Submit itself stays enabled.
 */
export function useInvalidFocus<Root extends HTMLElement = HTMLFormElement>(): [
  RefObject<Root | null>,
  () => void,
] {
  const ref = useRef<Root>(null);
  const [requests, setRequests] = useState(0);
  useEffect(() => {
    if (requests > 0) focusFirstInvalid(ref.current);
  }, [requests]);
  return [ref, () => setRequests((n) => n + 1)];
}

/**
 * A form whose one field holds its refusal: the form's ref, the refusal shown on
 * the field, and `refuse`, which sets it and, when there is one, focuses the
 * field. `refuse` answers whether the submit was refused.
 */
export function useFieldRefusal<Root extends HTMLElement = HTMLFormElement>() {
  const [error, setError] = useState<string | null>(null);
  const [formRef, focusFirstInvalid] = useInvalidFocus<Root>();
  const refuse = (refusal: string | null) => {
    setError(refusal);
    if (refusal !== null) focusFirstInvalid();
    return refusal !== null;
  };
  return { formRef, error, refuse };
}

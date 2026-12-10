import { expect, test } from "bun:test";
import { statusBadge } from "./statusBadge";

// The tone table in docs/design/components.md#badge, row by row.
test.each([
  ["competition", "draft", "neutral"],
  ["competition", "registration", "info"],
  ["competition", "active", "success"],
  ["competition", "ended", "neutral"],
  ["entry", "deleted", "neutral"],
  ["entry", "pending", "info"],
  ["entry", "incomplete", "warning"],
  ["entry", "approved", "success"],
  ["entry", "rejected", "danger"],
  ["claim", "withdrawn", "neutral"],
  ["claim", "pending", "info"],
  ["claim", "approved", "success"],
  ["claim", "rejected", "danger"],
  ["mission", "closed", "neutral"],
  ["mission", "draft", "neutral"],
] as const)("a %s that is %s is a %s Badge", (subject, status, tone) => {
  expect(statusBadge(subject, status as never).tone).toBe(tone);
});

test("the Badge reads the translated status", () => {
  expect(statusBadge("competition", "registration").children).toBe("Registration");
  expect(statusBadge("entry", "incomplete").children).toBe("Incomplete");
  expect(statusBadge("claim", "withdrawn").children).toBe("Withdrawn");
  expect(statusBadge("mission", "closed").children).toBe("Closed");
});

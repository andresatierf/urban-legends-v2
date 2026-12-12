import { expect, test } from "bun:test";
import { statusBadge } from "./statuses";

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
  ["mission", "open", "success"],
] as const)("a %s that is %s is a %s Badge", (subject, status, tone) => {
  expect(statusBadge(subject, status as never).tone).toBe(tone);
});

test("the Badge reads the translated status, one wording on both apps", () => {
  expect(statusBadge("competition", "registration").label).toBe("Registration");
  expect(statusBadge("competition", "active").label).toBe("Active");
  expect(statusBadge("entry", "incomplete").label).toBe("Incomplete");
  expect(statusBadge("claim", "withdrawn").label).toBe("Withdrawn");
  expect(statusBadge("mission", "closed").label).toBe("Closed");
});

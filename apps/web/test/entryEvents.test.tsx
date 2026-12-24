import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { TestBackend } from "@urban-legends/backend/testing";
import { afterEach, expect, test, vi } from "vitest";
import { renderAt } from "./renderAt";
import { sentEvents } from "./sentEvents";
import { seedFixtures, seedTeam } from "./seed";

// What recording an Entry sends to PostHog, over the real upload with only the upload URL's POST stubbed.

const CAPTAIN = "user_Alpha_captain";

afterEach(() => vi.restoreAllMocks());

async function openForm() {
  const rendered = await renderAt(
    ({ c2026 }: Awaited<ReturnType<typeof seedFixtures>>) => `/c/${c2026}/entries/new`,
    {
      as: CAPTAIN,
      seed: async (t) => {
        const ids = await seedFixtures(t);
        await t.run((ctx) =>
          ctx.db.patch(ids.c2026, {
            startsAt: Date.UTC(2026, 0, 1),
            endsAt: Date.UTC(2099, 0, 1),
            status: "active",
          }),
        );
        return { ...ids, alpha: await seedTeam(t, ids.c2026, "Alpha") };
      },
    },
  );
  // The form renders once its options and the Team have loaded.
  await screen.findByRole("heading", { level: 1, name: "Record entry" });
  await main().findByLabelText("Tier");
  return rendered;
}

const main = () => within(screen.getByRole("main"));

type Rendered = Awaited<ReturnType<typeof openForm>>;

const formEvents = ({ telemetry }: Rendered) =>
  sentEvents(telemetry, "entry_form_opened", "evidence_attached", "evidence_upload_failed");

const image = (name: string, type = "image/jpeg") => new File(["x"], name, { type });

function pick(...files: File[]) {
  fireEvent.change(main().getByLabelText("Your evidence"), { target: { files } });
}

function record() {
  fireEvent.change(main().getByLabelText("When it happened"), {
    target: { value: "2026-03-12T10:00" },
  });
  fireEvent.click(main().getByRole("button", { name: "Record entry" }));
}

/** The upload URL keeps what is posted, as `type`. */
function storeUploads(t: TestBackend, type: string) {
  vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
    Response.json({
      storageId: await t.run((ctx) => ctx.storage.store(new Blob(["x"], { type }))),
    }),
  );
}

test("opening the form and attaching images are sent, and a recorded Entry fails no upload", async () => {
  const rendered = await openForm();
  storeUploads(rendered.t, "image/png");
  const opened = ["entry_form_opened", { team_id: rendered.seeded.alpha }];
  expect(formEvents(rendered)).toEqual([opened]);

  // Only the images the picker takes count, and none is no attachment.
  pick(image("a.png", "image/png"), image("b.png", "image/png"), image("c.gif", "image/gif"));
  pick(image("d.gif", "image/gif"));
  const attached = ["evidence_attached", { count: 2 }];
  expect(formEvents(rendered)).toEqual([opened, attached]);

  record();
  await waitFor(() => expect(rendered.router.state.location.pathname).not.toMatch(/new$/));
  expect(formEvents(rendered)).toEqual([opened, attached]);
});

test.each([
  {
    stage: "upload_url",
    error_kind: "unexpected",
    calls: [{ function: "evidence:generateUploadUrl", outcome: "error" }],
    fail: ({ mutation }: Rendered) => void mutation.mockRejectedValueOnce(new Error("Lia's")),
  },
  {
    stage: "upload",
    error_kind: "http_500",
    // No Convex call failed.
    calls: [],
    fail: () =>
      void vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("no", { status: 500 })),
  },
  {
    stage: "admit",
    error_kind: "invalidUpload",
    calls: [
      { function: "evidence:registerUpload", outcome: "refused", refusal_code: "invalidUpload" },
    ],
    fail: ({ t }: Rendered) => storeUploads(t, "text/plain"),
  },
])(
  "an upload failing at $stage is sent once, without the file's name, besides the failed call",
  async (failure) => {
    const { fail, calls, ...reported } = failure;
    const rendered = await openForm();
    fail(rendered);
    pick(image("Lia.webp", "image/webp"));
    record();

    expect(await main().findByRole("alert")).toBeTruthy();
    expect(sentEvents(rendered.telemetry, "evidence_upload_failed")).toEqual([
      ["evidence_upload_failed", { ...reported, mime: "image/webp" }],
    ]);
    expect(sentEvents(rendered.telemetry, "function_failed")).toEqual(
      calls.map((call) => ["function_failed", expect.objectContaining(call)]),
    );
    // Picking and submitting rendered the form again, which is no second opening.
    expect(sentEvents(rendered.telemetry, "entry_form_opened")).toHaveLength(1);
  },
);

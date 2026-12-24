import { afterAll, describe, expect, test } from "bun:test";
import { type Telemetry, uploadEvidence } from "./index";

// A stand-in for a Convex upload URL: it answers a storage id named after what
// it received, or the status the path asks for.
const server = Bun.serve({
  port: 0,
  async fetch(request) {
    const status = Number(new URL(request.url).pathname.slice(1));
    if (status !== 200) return new Response("no", { status });
    const body = await request.text();
    return Response.json({
      storageId: `${request.method} ${request.headers.get("Content-Type")} ${body}`,
    });
  },
});
afterAll(() => server.stop());

type Upload = Parameters<typeof uploadEvidence>[0];

/** Uploads a JPEG with `overrides`, and returns what came of it and what was sent to telemetry. */
async function upload(overrides: Partial<Upload> = {}) {
  const captured: unknown[][] = [];
  const telemetry: Telemetry = {
    capture: (...event) => void captured.push(event),
    captureException: () => undefined,
    sessionId: () => undefined,
    identify: () => {},
    reset: () => {},
  };
  const admitted: string[] = [];
  const result = await uploadEvidence({
    body: new Blob(["proof"]),
    contentType: "image/jpeg",
    pickedType: "image/jpeg",
    uploadUrl: async () => `${server.url.href}200`,
    admit: async (storageId) => void admitted.push(storageId),
    telemetry,
    ...overrides,
  }).catch((error: unknown) => error);
  return { result, admitted, captured };
}

const failed = (stage: string, error_kind: string, mime = "image/jpeg") => [
  ["evidence_upload_failed", { stage, error_kind, mime }],
];

describe("uploadEvidence", () => {
  test("posts the body with its content type, then admits and returns the storage id", async () => {
    const { result, admitted, captured } = await upload();

    expect(result).toBe("POST image/jpeg proof");
    expect(admitted).toEqual(["POST image/jpeg proof"]);
    expect(captured).toEqual([]);
  });

  test("a refused upload URL is reported by its refusal code and rethrown", async () => {
    const refusal = { data: { code: "competitionNotActive" } };
    const { result, captured } = await upload({ uploadUrl: () => Promise.reject(refusal) });

    expect(result).toBe(refusal);
    expect(captured).toEqual(failed("upload_url", "competitionNotActive"));
  });

  test("a rejected post is reported by its status", async () => {
    const { result, admitted, captured } = await upload({
      uploadUrl: async () => `${server.url.href}413`,
    });

    expect((result as Error).message).toBe("Upload failed with status 413.");
    expect(admitted).toEqual([]);
    expect(captured).toEqual(failed("upload", "http_413"));
  });

  test("a post that never arrives is a network failure", async () => {
    const { captured } = await upload({ uploadUrl: async () => "http://localhost:1/" });

    expect(captured).toEqual(failed("upload", "network"));
  });

  test("an image the server will not keep is reported at the admit stage", async () => {
    const refusal = { data: { code: "invalidUpload" } };
    const { result, captured } = await upload({ admit: () => Promise.reject(refusal) });

    expect(result).toBe(refusal);
    expect(captured).toEqual(failed("admit", "invalidUpload"));
  });

  test("neither an error's message nor an unknown type is ever sent", async () => {
    const { captured } = await upload({
      pickedType: "Lia at the beach.heic",
      admit: () => Promise.reject(new Error("Lia Costa's photo")),
    });

    expect(captured).toEqual(failed("admit", "unexpected", "other"));
  });

  test("the picked type is sent, not the one it was converted to", async () => {
    const { captured } = await upload({
      pickedType: "image/heic",
      admit: () => Promise.reject(new Error("no")),
    });

    expect(captured).toEqual(failed("admit", "unexpected", "image/heic"));
  });
});

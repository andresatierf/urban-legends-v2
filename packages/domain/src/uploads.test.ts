import { afterAll, describe, expect, test } from "bun:test";
import { postUpload } from "./index";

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

describe("postUpload", () => {
  test("posts the body with its content type and returns the storage id", async () => {
    const storageId = await postUpload(`${server.url.href}200`, new Blob(["proof"]), "image/jpeg");
    expect(storageId).toBe("POST image/jpeg proof");
  });

  test("refuses a failed upload with its status", async () => {
    // oxlint-disable-next-line typescript/await-thenable -- bun-types types `rejects` as sync; at runtime it must be awaited
    await expect(
      postUpload(`${server.url.href}413`, new Blob(["proof"]), "image/jpeg"),
    ).rejects.toThrow("Upload failed with status 413.");
  });
});

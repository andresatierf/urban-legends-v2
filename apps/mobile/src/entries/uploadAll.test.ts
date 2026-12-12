/// <reference types="bun" />
import { expect, test } from "bun:test";
import { uploadAll } from "./uploadAll";

const image = (uri: string) => ({ uri, width: 1, height: 1 });

test("uploads the images one after another, keeping their order", async () => {
  const started: string[] = [];
  const upload = async ({ uri }: { uri: string }) => {
    started.push(uri);
    await Promise.resolve();
    return `storage-${uri}`;
  };
  expect(await uploadAll([image("a"), image("b")], upload)).toEqual(["storage-a", "storage-b"]);
  expect(started).toEqual(["a", "b"]);
});

test("stops at the first refused upload", async () => {
  const started: string[] = [];
  const upload = async ({ uri }: { uri: string }) => {
    started.push(uri);
    if (uri === "a") throw new Error("invalidUpload");
    return uri;
  };
  // oxlint-disable-next-line typescript/await-thenable -- bun-types types `rejects` as sync; at runtime it must be awaited
  await expect(uploadAll([image("a"), image("b")], upload)).rejects.toThrow("invalidUpload");
  expect(started).toEqual(["a"]);
});

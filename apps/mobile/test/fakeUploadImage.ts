import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import type { TestBackend } from "@urban-legends/backend/testing";
import { useCallback } from "react";
import type { PickedImage } from "../src/entries/uploadImage";
import { useAction, useMutation } from "../src/lib/calls";

// Stands in for src/entries/uploadImage under Jest: nothing is resized or
// posted. The picked image is stored straight into the test backend as a blob
// of its `mimeType` (JPEG when absent, as the real module always sends), and
// the real `generateUploadUrl` and `registerUpload` run around it.

let backend: TestBackend | undefined;

/** Points the fake at the backend a screen test seeded; call it from the seed. */
export function storeUploadsIn(t: TestBackend) {
  backend = t;
}

export function useUploadImage(
  competitionId: Id<"competitions">,
): (image: PickedImage) => Promise<Id<"_storage">> {
  const generateUploadUrl = useMutation(api.evidence.generateUploadUrl);
  const registerUpload = useAction(api.evidence.registerUpload);

  return useCallback(
    async (image: PickedImage) => {
      if (backend === undefined) throw new Error("call storeUploadsIn(t) from the test's seed");
      await generateUploadUrl({ competitionId });
      const blob = new Blob([image.uri], { type: image.mimeType ?? "image/jpeg" });
      const storageId = await backend.run((ctx) => ctx.storage.store(blob));
      await registerUpload({ storageId });
      return storageId;
    },
    [competitionId, generateUploadUrl, registerUpload],
  );
}

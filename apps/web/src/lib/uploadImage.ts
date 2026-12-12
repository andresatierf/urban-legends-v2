import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { postUpload } from "@urban-legends/domain";
import { useAction, useMutation } from "convex/react";
import { useCallback } from "react";

/**
 * Uploads one image as Evidence-to-be and returns its storage id, ready for
 * `entries.create` or `entries.fulfil`: an upload URL for the Competition, the
 * file posted to it as is (no resizing on the web), then `registerUpload`, which
 * refuses `invalidUpload` for anything the server will not keep.
 */
export function useUploadImage(
  competitionId: Id<"competitions">,
): (file: File) => Promise<Id<"_storage">> {
  const generateUploadUrl = useMutation(api.evidence.generateUploadUrl);
  const registerUpload = useAction(api.evidence.registerUpload);

  return useCallback(
    async (file: File) => {
      const url = await generateUploadUrl({ competitionId });
      const storageId = (await postUpload(url, file, file.type)) as Id<"_storage">;
      await registerUpload({ storageId });
      return storageId;
    },
    [competitionId, generateUploadUrl, registerUpload],
  );
}

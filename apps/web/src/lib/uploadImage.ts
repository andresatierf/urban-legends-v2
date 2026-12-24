import { useRouter } from "@tanstack/react-router";
import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { uploadEvidence } from "@urban-legends/domain";
import { useCallback } from "react";
import { useAction, useMutation } from "./calls";

/**
 * Uploads one image as Evidence-to-be and returns its storage id, ready for
 * `entries.create` or `entries.fulfil`: an upload URL for the Competition, the
 * file posted to it as is (no resizing on the web), then `registerUpload`, which
 * refuses `invalidUpload` for anything the server will not keep. A failure is sent
 * as `evidence_upload_failed`, besides the `function_failed` the calls themselves send.
 */
export function useUploadImage(
  competitionId: Id<"competitions">,
): (file: File) => Promise<Id<"_storage">> {
  const { telemetry } = useRouter().options.context;
  const generateUploadUrl = useMutation(api.evidence.generateUploadUrl);
  const registerUpload = useAction(api.evidence.registerUpload);

  return useCallback(
    (file: File) =>
      uploadEvidence<Id<"_storage">>({
        body: file,
        contentType: file.type,
        pickedType: file.type,
        uploadUrl: () => generateUploadUrl({ competitionId }),
        admit: (storageId) => registerUpload({ storageId }),
        telemetry,
      }),
    [competitionId, generateUploadUrl, registerUpload, telemetry],
  );
}

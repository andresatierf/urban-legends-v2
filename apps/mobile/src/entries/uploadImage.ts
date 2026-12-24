import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { type Telemetry, uploadEvidence } from "@urban-legends/domain";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useCallback } from "react";
import { useAction, useMutation } from "../lib/calls";
import { useTelemetry } from "../telemetry/TelemetryProvider";

/** A photo from the camera or the library, as the Evidence picker holds it. */
export type PickedImage = {
  uri: string;
  width: number;
  height: number;
  mimeType?: string | undefined;
};

/** The longest edge an uploaded image keeps, in px. */
const UPLOAD_LONG_EDGE = 2048;
const JPEG_QUALITY = 0.8;

// Shrinks the long edge to UPLOAD_LONG_EDGE (never enlarging) and re-encodes as
// JPEG, so a HEIC or an oversized photo leaves the phone small and readable.
async function shrinkToJpeg({ uri, width, height }: PickedImage): Promise<string> {
  const context = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > UPLOAD_LONG_EDGE) {
    context.resize(width >= height ? { width: UPLOAD_LONG_EDGE } : { height: UPLOAD_LONG_EDGE });
  }
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
  return saved.uri;
}

// The shrunk photo, ready to post. Nothing past the form hears of a failure here, so it goes to Sentry. What
// was thrown stays out of the report, because Expo's messages quote the file's path; its code does not.
async function shrunkBody(image: PickedImage, telemetry: Telemetry): Promise<Blob> {
  try {
    return await (await fetch(await shrinkToJpeg(image))).blob();
  } catch (thrown) {
    const code = (thrown as { code?: unknown } | null)?.code;
    const error = new Error("The photo could not be shrunk for upload.");
    telemetry.captureException(error, {
      tags: { image_error: typeof code === "string" ? code : "unknown" },
    });
    throw error;
  }
}

/**
 * Uploads one picked image as Evidence-to-be and returns its storage id, ready
 * for `entries.create` or `entries.fulfil`: resized and converted to JPEG, posted
 * to an upload URL for the Competition, then `registerUpload`, which refuses
 * `invalidUpload` for anything the server will not keep. A failure from the
 * upload URL on is sent as `evidence_upload_failed`; one before it goes to Sentry
 * alone. Most screen tests replace this module (test/fakeUploadImage.ts).
 */
export function useUploadImage(
  competitionId: Id<"competitions">,
): (image: PickedImage) => Promise<Id<"_storage">> {
  const telemetry = useTelemetry();
  const generateUploadUrl = useMutation(api.evidence.generateUploadUrl);
  const registerUpload = useAction(api.evidence.registerUpload);

  return useCallback(
    async (image: PickedImage) => {
      const body = await shrunkBody(image, telemetry);
      return uploadEvidence<Id<"_storage">>({
        body,
        contentType: "image/jpeg",
        pickedType: image.mimeType,
        uploadUrl: () => generateUploadUrl({ competitionId }),
        admit: (storageId) => registerUpload({ storageId }),
        telemetry,
      });
    },
    [competitionId, generateUploadUrl, registerUpload, telemetry],
  );
}

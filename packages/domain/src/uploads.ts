import { EVIDENCE_CONTENT_TYPES } from "./entries";
import type { ClientEvents, EvidenceMime, UploadErrorKind } from "./observability/events";
import { refusalCode } from "./refusals";
import type { Telemetry } from "./telemetry";

/**
 * Uploads one image as Evidence-to-be and returns its storage id: gets an upload
 * URL, posts the body to it, then has the server admit what arrived. Both apps
 * upload this way; what they post (the web's file as is, mobile's shrunk JPEG)
 * is theirs. A failure is sent as `evidence_upload_failed` and rethrown.
 */
export async function uploadEvidence<StorageId extends string>({
  body,
  contentType,
  pickedType,
  uploadUrl,
  admit,
  telemetry,
}: {
  body: Blob;
  contentType: string;
  /** The type of the image as it was picked, before any conversion. */
  pickedType: string | undefined;
  /** `evidence.generateUploadUrl`. */
  uploadUrl: () => Promise<string>;
  /** `evidence.registerUpload`. */
  admit: (storageId: StorageId) => Promise<unknown>;
  telemetry: Telemetry;
}): Promise<StorageId> {
  let stage: ClientEvents["evidence_upload_failed"]["stage"] = "upload_url";
  try {
    const url = await uploadUrl();
    stage = "upload";
    const storageId = (await postUpload(url, body, contentType)) as StorageId;
    stage = "admit";
    await admit(storageId);
    return storageId;
  } catch (error) {
    telemetry.capture("evidence_upload_failed", {
      stage,
      error_kind: errorKind(error),
      mime: evidenceMime(pickedType),
    });
    throw error;
  }
}

async function postUpload(uploadUrl: string, body: Blob, contentType: string): Promise<string> {
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body,
  }).catch((error: unknown) => {
    throw new UploadError("network", "Upload failed: no response.", { cause: error });
  });
  if (!response.ok)
    throw new UploadError(
      `http_${response.status}`,
      `Upload failed with status ${response.status}.`,
    );
  const { storageId } = (await response.json()) as { storageId: string };
  return storageId;
}

class UploadError extends Error {
  readonly kind: UploadErrorKind;
  constructor(kind: UploadErrorKind, message: string, options?: ErrorOptions) {
    super(message, options);
    this.kind = kind;
  }
}

// Never the message, which can quote anything.
function errorKind(error: unknown): UploadErrorKind {
  return refusalCode(error) ?? (error instanceof UploadError ? error.kind : "unexpected");
}

// What a phone's library holds besides what the server takes.
const KNOWN_TYPES: readonly EvidenceMime[] = [
  ...EVIDENCE_CONTENT_TYPES,
  "image/heic",
  "image/heif",
];

// From a fixed set: the picker's word for a type is the device's, and could be anything.
function evidenceMime(type: string | undefined): EvidenceMime {
  return KNOWN_TYPES.find((known) => known === type) ?? "other";
}

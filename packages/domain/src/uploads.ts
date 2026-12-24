import { EVIDENCE_CONTENT_TYPES } from "./entries";
import type { ClientEvents, EvidenceMime, UploadErrorKind } from "./observability/events";
import { refusalCode } from "./refusals";
import { type Telemetry, unthrowing } from "./telemetry";

/**
 * Uploads one image as Evidence-to-be and returns its storage id: gets an upload
 * URL, posts the body to it, then has the server admit what arrived. Both apps
 * upload this way; what they post (the web's file as is, mobile's shrunk JPEG)
 * is theirs. A failure is sent as `evidence_upload_failed` and rethrown. One of the
 * post itself also goes to Sentry, unless it was cancelled: the forms show it to the
 * User and stop there. The other two stages are Convex calls, which report their own
 * failures (`observedCall`).
 */
export async function uploadEvidence<StorageId extends string>({
  body,
  contentType,
  pickedType,
  uploadUrl,
  admit,
  telemetry: port,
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
  const telemetry = unthrowing(port);
  let stage: ClientEvents["evidence_upload_failed"]["stage"] = "upload_url";
  try {
    const url = await uploadUrl();
    stage = "upload";
    const storageId = (await postUpload(url, body, contentType)) as StorageId;
    stage = "admit";
    await admit(storageId);
    return storageId;
  } catch (error) {
    if (error instanceof UploadError && !error.cancelled) {
      telemetry.captureException(error, { tags: { upload_error: error.kind } });
    }
    telemetry.capture("evidence_upload_failed", {
      stage,
      error_kind: errorKind(error),
      mime: evidenceMime(pickedType),
    });
    throw error;
  }
}

// Throws an UploadError alone, which names neither the URL, whose query is a token, nor what `fetch` threw:
// some engines quote the URL in it, and Sentry would send it along as the cause.
async function postUpload(uploadUrl: string, body: Blob, contentType: string): Promise<string> {
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body,
  }).catch((error: unknown) => {
    throw new UploadError("network", "Upload failed: no response.", isAbort(error));
  });
  if (!response.ok)
    throw new UploadError(
      `http_${response.status}`,
      `Upload failed with status ${response.status}.`,
    );
  const { storageId } = (await response.json().catch((error: unknown) => {
    throw new UploadError("unexpected", "Upload failed: unreadable response.", isAbort(error));
  })) as { storageId: string };
  return storageId;
}

const isAbort = (error: unknown) => (error as { name?: unknown } | null)?.name === "AbortError";

class UploadError extends Error {
  override readonly name = "UploadError";
  readonly kind: UploadErrorKind;
  readonly cancelled: boolean;
  constructor(kind: UploadErrorKind, message: string, cancelled = false) {
    super(message);
    this.kind = kind;
    this.cancelled = cancelled;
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

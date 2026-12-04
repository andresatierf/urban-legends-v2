// What an Evidence upload may be, shared by both apps' pickers and the
// backend's `registerUpload` check.
export const UPLOAD_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type UploadImageType = (typeof UPLOAD_IMAGE_TYPES)[number];

// 10 MB, inclusive.
export const UPLOAD_MAX_BYTES = 10 * 1024 * 1024;

export function isAcceptedUpload(contentType: string | undefined, size: number): boolean {
  return UPLOAD_IMAGE_TYPES.some((type) => type === contentType) && size <= UPLOAD_MAX_BYTES;
}

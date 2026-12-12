/**
 * Posts one file to a Convex upload URL (`evidence.generateUploadUrl`) and
 * returns the storage id Convex answers with. Both apps upload Evidence this
 * way; what they post (the web's file as is, mobile's shrunk JPEG) is theirs.
 */
export async function postUpload(
  uploadUrl: string,
  body: Blob,
  contentType: string,
): Promise<string> {
  const response = await fetch(uploadUrl, {
    method: "POST",
    headers: { "Content-Type": contentType },
    body,
  });
  if (!response.ok) throw new Error(`Upload failed with status ${response.status}.`);
  const { storageId } = (await response.json()) as { storageId: string };
  return storageId;
}

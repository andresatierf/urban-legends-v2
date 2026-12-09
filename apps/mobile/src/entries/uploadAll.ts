import type { PickedImage } from "./uploadImage";

/**
 * Uploads picked images one at a time, in order, with `useUploadImage`'s upload,
 * and returns their storage ids. The first refused upload stops the rest.
 */
export async function uploadAll<StorageId>(
  images: readonly PickedImage[],
  upload: (image: PickedImage) => Promise<StorageId>,
): Promise<StorageId[]> {
  const storageIds: StorageId[] = [];
  for (const image of images) storageIds.push(await upload(image));
  return storageIds;
}

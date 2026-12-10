import {
  EVIDENCE_CONTENT_TYPES,
  EVIDENCE_MAX_BYTES,
  isEvidenceContentType,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { X } from "lucide-react";
import { useEffect, useId, useState } from "react";

/** A picked image, keyed so the same file picked twice stays two thumbnails. */
export type PickedImage = { key: number; file: File };

let nextKey = 0;

/**
 * A multi-file picker for Evidence images, with a thumbnail and a remove button
 * per pick. Files that are not an accepted type, or are over the size limit, are
 * left out with an inline note; how many images a write takes is the caller's
 * check, as it is the server's.
 */
export function EvidencePicker({
  value,
  onChange,
}: {
  value: PickedImage[];
  onChange: (update: (current: PickedImage[]) => PickedImage[]) => void;
}) {
  const id = useId();
  const [refused, setRefused] = useState<string[]>([]);

  const pick = (files: FileList | null) => {
    const picked = [...(files ?? [])];
    const accepted = picked.filter(
      (file) => isEvidenceContentType(file.type) && file.size <= EVIDENCE_MAX_BYTES,
    );
    setRefused(picked.filter((file) => !accepted.includes(file)).map((file) => file.name));
    onChange((current) => [...current, ...accepted.map((file) => ({ key: nextKey++, file }))]);
  };

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-body font-semibold">
        {m["entry.yourEvidence"]()}
      </label>
      <input
        id={id}
        type="file"
        multiple
        accept={EVIDENCE_CONTENT_TYPES.join(",")}
        aria-describedby={`${id}-hint`}
        onChange={(event) => {
          pick(event.target.files);
          // So picking the same file again still fires a change.
          event.target.value = "";
        }}
        className="text-body file:mr-3 file:rounded-sm file:border file:border-input file:bg-transparent file:px-3 file:py-1.5 file:text-body"
      />
      <p id={`${id}-hint`} className="text-caption text-muted-foreground">
        {m["entry.evidenceHint"]()}
      </p>
      {refused.map((name) => (
        <p key={name} role="alert" className="text-body text-destructive">
          {m["entry.evidenceRefused"]({ name })}
        </p>
      ))}
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map(({ key, file }) => (
            <li key={key} className="relative">
              <Thumbnail file={file} />
              <button
                type="button"
                aria-label={m["entry.removeImage"]({ name: file.name })}
                onClick={() => onChange((current) => current.filter((image) => image.key !== key))}
                className="absolute -top-1.5 -right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-foreground text-background"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// A local preview of a picked file, released when it leaves the list.
function Thumbnail({ file }: { file: File }) {
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <img
      src={src}
      alt={file.name}
      className="size-20 rounded-sm object-cover ring-1 ring-foreground/10"
    />
  );
}

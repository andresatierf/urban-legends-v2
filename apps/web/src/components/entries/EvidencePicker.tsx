import {
  EVIDENCE_CONTENT_TYPES,
  EVIDENCE_MAX_BYTES,
  isEvidenceContentType,
} from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { X } from "lucide-react";
import { useCallback, useState } from "react";
import { Field, useFieldControl } from "~/components/ui/field";
import { IconButton } from "~/components/ui/icon-button";
import { InlineAlert } from "~/components/ui/inline-alert";

/** A picked image, keyed so the same file picked twice stays two thumbnails. */
export type PickedImage = { key: number; file: File };

let nextKey = 0;

/**
 * A multi-file picker for Evidence images, with a thumbnail and a remove button
 * per pick. Files that are not an accepted type, or are over the size limit, are
 * left out with an InlineAlert; how many images a write takes is the caller's
 * check, as it is the server's.
 */
export function EvidencePicker({
  value,
  onChange,
  onAttached,
}: {
  value: PickedImage[];
  onChange: (update: (current: PickedImage[]) => PickedImage[]) => void;
  /** Told how many images a pick added, when it added any. */
  onAttached?: (count: number) => void;
}) {
  const [refused, setRefused] = useState<string[]>([]);

  const pick = (files: FileList | null) => {
    const picked = [...(files ?? [])];
    const accepted = picked.filter(
      (file) => isEvidenceContentType(file.type) && file.size <= EVIDENCE_MAX_BYTES,
    );
    setRefused(picked.filter((file) => !accepted.includes(file)).map((file) => file.name));
    onChange((current) => [...current, ...accepted.map((file) => ({ key: nextKey++, file }))]);
    if (accepted.length > 0) onAttached?.(accepted.length);
  };

  return (
    <div className="flex flex-col gap-2">
      <Field label={m["entry.yourEvidence"]()} hint={m["entry.evidenceHint"]()}>
        <FileInput onPick={pick} />
      </Field>
      {refused.length > 0 && (
        <InlineAlert>
          {refused.map((name) => (
            <p key={name}>{m["entry.evidenceRefused"]({ name })}</p>
          ))}
        </InlineAlert>
      )}
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {value.map(({ key, file }) => (
            <li key={key} className="flex items-start gap-1">
              <Thumbnail file={file} />
              <IconButton
                size="icon-sm"
                label={m["entry.removeImage"]({ name: file.name })}
                icon={<X aria-hidden="true" />}
                onClick={() => onChange((current) => current.filter((image) => image.key !== key))}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// The native file input, named and described by its Field. Clearing it after each pick
// means picking the same file again still fires a change.
function FileInput({ onPick }: { onPick: (files: FileList | null) => void }) {
  return (
    <input
      {...useFieldControl()}
      type="file"
      multiple
      accept={EVIDENCE_CONTENT_TYPES.join(",")}
      onChange={(event) => {
        onPick(event.target.files);
        event.target.value = "";
      }}
      className="text-body file:mr-3 file:rounded-sm file:border file:border-input file:bg-transparent file:px-3 file:py-1 file:text-body"
    />
  );
}

// A local preview of a picked file, released when it leaves the list. The ref
// callback sets the object URL on the image itself and revokes it on cleanup.
function Thumbnail({ file }: { file: File }) {
  const preview = useCallback(
    (img: HTMLImageElement | null) => {
      if (img === null) return;
      const url = URL.createObjectURL(file);
      img.src = url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );

  return (
    <img
      ref={preview}
      alt={file.name}
      className="size-20 rounded-sm border border-border object-cover"
    />
  );
}

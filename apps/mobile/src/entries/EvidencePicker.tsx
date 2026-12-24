import { m } from "@urban-legends/i18n";
import * as ImagePicker from "expo-image-picker";
import { X } from "lucide-react-native";
import { type Ref, useRef, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { Button } from "../components/Button";
import { InlineAlert } from "../components/InlineAlert";
import { Sheet } from "../components/Sheet";
import { useThemeColors } from "../theme/colors";
import type { PickedImage } from "./uploadImage";

// The remove ✕ is a 24pt circle; the slop brings it to 48.
const REMOVE_SLOP = 12;

function picked(result: ImagePicker.ImagePickerResult): PickedImage[] {
  if (result.canceled) return [];
  return result.assets.map(({ uri, width, height, mimeType }) => ({
    uri,
    width,
    height,
    mimeType,
  }));
}

// The picked images, each with its remove; nothing before the first pick.
function PickedThumbnails({
  images,
  onChange,
}: {
  images: PickedImage[];
  onChange: (images: PickedImage[]) => void;
}) {
  const colors = useThemeColors();
  if (images.length === 0) return null;

  return (
    <View className="flex-row flex-wrap gap-2">
      {images.map((image, index) => (
        <View key={`${image.uri}-${index}`} className="size-20 overflow-hidden rounded-lg bg-muted">
          <Image source={{ uri: image.uri }} className="size-20" />
          <Pressable
            role="button"
            aria-label={m["entry.removeImageAt"]({ index: index + 1 })}
            hitSlop={REMOVE_SLOP}
            onPress={() => onChange(images.filter((_, i) => i !== index))}
            className="absolute top-1 right-1 size-6 items-center justify-center rounded-full border border-border bg-background"
          >
            <X size={16} color={colors["--foreground"]} aria-hidden />
          </Pressable>
        </View>
      ))}
    </View>
  );
}

// The picker's label and count, with the count's error under them: one stop the form can focus.
function EvidenceCount({
  count,
  max,
  error,
  ref,
}: {
  count: number;
  max: number;
  error: string | undefined;
  ref: Ref<View> | undefined;
}) {
  return (
    <View ref={ref} accessible className="flex-row flex-wrap items-baseline justify-between gap-2">
      <Text className="font-sans text-body font-semibold text-foreground">
        {m["entry.yourEvidence"]()}
      </Text>
      <Text className="font-sans text-body font-regular text-muted-foreground tabular-nums">
        {m["entry.evidenceCount"]({ count, max })}
      </Text>
      {error !== undefined && (
        <Text className="w-full font-sans text-body font-regular text-destructive">{error}</Text>
      )}
    </View>
  );
}

/** The client's refusal of an image count outside `min`..`max`, for the picker: or nothing wrong. */
export function evidenceCountError(count: number, { min, max }: { min: number; max: number }) {
  return count < min || count > max
    ? m["error.invalidEvidenceCount.range"]({ min, max })
    : undefined;
}

/**
 * A Participation's images before upload: thumbnails with remove, and an Add
 * evidence sheet offering Take photo, or Choose from library with multi-select
 * up to what is left of `max`. Add is gone once `max` is reached; anything a
 * library returns past the allowance is dropped. Nothing is uploaded here. A
 * count the form refuses is its `error`, shown under the count; the form moves
 * the screen reader to it through `ref`.
 */
export function EvidencePicker({
  images,
  onChange,
  onAttached,
  max,
  error,
  ref,
}: {
  images: PickedImage[];
  onChange: (images: PickedImage[]) => void;
  /** Told how many images a photo or a pick added, when it added any. */
  onAttached?: (count: number) => void;
  max: number;
  error?: string;
  ref?: Ref<View>;
}) {
  const [open, setOpen] = useState(false);
  const opener = useRef<View>(null);
  const [cameraDenied, setCameraDenied] = useState(false);
  const remaining = max - images.length;

  const add = (more: PickedImage[]) => {
    const added = more.slice(0, remaining);
    onChange([...images, ...added]);
    if (added.length > 0) onAttached?.(added.length);
  };

  const takePhoto = async () => {
    setOpen(false);
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    setCameraDenied(!permission.granted);
    if (!permission.granted) return;
    add(picked(await ImagePicker.launchCameraAsync({ mediaTypes: ["images"] })));
  };

  const chooseFromLibrary = async () => {
    setOpen(false);
    add(
      picked(
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsMultipleSelection: remaining > 1,
          selectionLimit: remaining,
        }),
      ),
    );
  };

  return (
    <View className="gap-2">
      <EvidenceCount ref={ref} count={images.length} max={max} error={error} />
      <PickedThumbnails images={images} onChange={onChange} />
      {remaining > 0 && (
        <Button
          variant="secondary"
          label={m["entry.addEvidence"]()}
          ref={opener}
          onPress={() => setOpen(true)}
        />
      )}
      <InlineAlert message={cameraDenied ? m["entry.cameraDenied"]() : undefined} />
      {open && (
        <Sheet title={m["entry.addEvidence"]()} trigger={opener} onClose={() => setOpen(false)}>
          <Button label={m["entry.takePhoto"]()} onPress={() => void takePhoto()} />
          <Button
            variant="secondary"
            label={m["entry.chooseFromLibrary"]()}
            onPress={() => void chooseFromLibrary()}
          />
        </Sheet>
      )}
    </View>
  );
}

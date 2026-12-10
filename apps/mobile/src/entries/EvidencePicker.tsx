import { m } from "@urban-legends/i18n";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { ActionButton } from "../components/ActionButton";
import { InlineRefusal } from "../components/InlineRefusal";
import { Sheet } from "../components/Sheet";
import type { PickedImage } from "./uploadImage";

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
  if (images.length === 0) return null;

  return (
    <View className="flex-row flex-wrap gap-2">
      {images.map((image, index) => (
        <View key={`${image.uri}-${index}`} className="size-20 overflow-hidden rounded-lg bg-muted">
          <Image source={{ uri: image.uri }} className="size-20" />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={m["entry.removeImageAt"]({ index: index + 1 })}
            onPress={() => onChange(images.filter((_, i) => i !== index))}
            className="absolute top-1 right-1 size-6 items-center justify-center rounded-full bg-black/60"
          >
            <Text className="font-sans text-caption font-regular text-white">✕</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

/**
 * A Participation's images before upload: thumbnails with remove, and an Add
 * evidence sheet offering Take photo, or Choose from library with multi-select
 * up to what is left of `max`. Add is gone once `max` is reached; anything a
 * library returns past the allowance is dropped. Nothing is uploaded here.
 */
export function EvidencePicker({
  images,
  onChange,
  max,
}: {
  images: PickedImage[];
  onChange: (images: PickedImage[]) => void;
  max: number;
}) {
  const [open, setOpen] = useState(false);
  const [cameraDenied, setCameraDenied] = useState(false);
  const remaining = max - images.length;

  const add = (more: PickedImage[]) => onChange([...images, ...more.slice(0, remaining)]);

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
      <View className="flex-row items-baseline justify-between">
        <Text className="font-sans font-semibold text-foreground">{m["entry.yourEvidence"]()}</Text>
        <Text className="font-sans text-body font-regular text-muted-foreground">
          {m["entry.evidenceCount"]({ count: images.length, max })}
        </Text>
      </View>
      <PickedThumbnails images={images} onChange={onChange} />
      {remaining > 0 && (
        <ActionButton
          variant="outline"
          label={m["entry.addEvidence"]()}
          onPress={() => setOpen(true)}
        />
      )}
      <InlineRefusal message={cameraDenied ? m["entry.cameraDenied"]() : undefined} />
      {open && (
        <Sheet title={m["entry.addEvidence"]()} onClose={() => setOpen(false)}>
          <ActionButton label={m["entry.takePhoto"]()} onPress={() => void takePhoto()} />
          <ActionButton
            variant="outline"
            label={m["entry.chooseFromLibrary"]()}
            onPress={() => void chooseFromLibrary()}
          />
        </Sheet>
      )}
    </View>
  );
}

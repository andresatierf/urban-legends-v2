import type { DeletedUser } from "@urban-legends/domain";
import { m } from "@urban-legends/i18n";
import { Image, Text, View } from "react-native";

type Props = {
  user: DeletedUser | { displayName: string; imageUrl?: string | undefined };
  /** `avatar` is the picture alone, as in a header; `full`, the default, adds the name beside it. */
  variant?: "avatar" | "full";
};

/**
 * How a User appears wherever one is shown. A deleted User is always the
 * translated label over a neutral glyph: never an initial or a picture, even
 * before the scrub blanks their fields.
 */
export function UserIdentity({ user, variant = "full" }: Props) {
  const deleted = "deleted" in user;
  const name = deleted ? m["user.deleted"]() : user.displayName;

  let avatar;
  if (deleted) {
    avatar = <View testID="user-identity-deleted" className="size-8 rounded-full bg-muted" />;
  } else if (user.imageUrl !== undefined) {
    avatar = <Image source={{ uri: user.imageUrl }} className="size-8 rounded-full" />;
  } else {
    avatar = (
      <View className="size-8 items-center justify-center rounded-full bg-muted">
        <Text className="font-sans font-semibold text-muted-foreground">
          {name.charAt(0).toUpperCase()}
        </Text>
      </View>
    );
  }

  return (
    <View
      accessible={variant === "full"}
      accessibilityLabel={variant === "full" ? name : undefined}
      className="flex-row items-center gap-2"
    >
      {avatar}
      {variant === "full" && <Text className="font-sans font-regular text-foreground">{name}</Text>}
    </View>
  );
}

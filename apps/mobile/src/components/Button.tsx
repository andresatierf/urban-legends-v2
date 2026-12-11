import { type Href, Link } from "expo-router";
import type { Ref } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

// docs/design/components.md#button: six variants, one size (min-h-12, 48pt). The
// label wraps, so nothing clips at the largest font scale.
const LOOK = {
  default: {
    box: "bg-primary",
    label: "text-primary-foreground",
    spinner: "accent-primary-foreground",
  },
  secondary: {
    box: "bg-secondary",
    label: "text-secondary-foreground",
    spinner: "accent-secondary-foreground",
  },
  outline: { box: "border border-border", label: "text-foreground", spinner: "accent-foreground" },
  ghost: { box: "", label: "text-foreground", spinner: "accent-foreground" },
  "destructive-outline": {
    box: "border border-ring-danger",
    label: "text-destructive",
    spinner: "accent-destructive",
  },
  destructive: {
    box: "bg-destructive",
    label: "text-destructive-foreground",
    spinner: "accent-destructive-foreground",
  },
} as const;

// Pressable already ignores presses while `aria-disabled`; this keeps the press from
// reaching anything above it either.
const inertPress = () => {};

type ButtonVariant = keyof typeof LOOK;

const box = (variant: ButtonVariant) =>
  `min-h-12 items-center justify-center rounded-lg px-4 py-3 ${LOOK[variant].box}`;
const label = (variant: ButtonVariant) =>
  `text-center font-sans text-body font-semibold ${LOOK[variant].label}`;

/**
 * A button that acts. While its write is `pending` the label hides behind a
 * spinner, the name stays, and it is natively disabled and busy. With a
 * `disabledReason` it stays reachable but inert, and shows the reason under it
 * and in its hint (docs/design/accessibility-mobile.md#disabled-with-a-reason).
 * In a row, `accessibleName` names it by the row's subject behind a short label.
 */
export function Button({
  ref,
  label: text,
  accessibleName = text,
  onPress,
  variant = "default",
  pending = false,
  disabledReason,
}: {
  /** For a Sheet's `trigger`: where focus returns when the Sheet it opens closes. */
  ref?: Ref<View>;
  label: string;
  accessibleName?: string;
  onPress: () => void;
  variant?: ButtonVariant;
  pending?: boolean;
  disabledReason?: string;
}) {
  const inert = disabledReason !== undefined;
  const button = (
    <Pressable
      ref={ref}
      role="button"
      aria-label={accessibleName}
      aria-busy={pending}
      aria-disabled={inert || undefined}
      accessibilityHint={disabledReason}
      disabled={pending || undefined}
      onPress={inert ? inertPress : onPress}
      className={`${box(variant)} ${inert ? "opacity-60" : ""}`}
    >
      <Text className={`${label(variant)} ${pending ? "opacity-0" : ""}`}>{text}</Text>
      {pending && (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator colorClassName={LOOK[variant].spinner} />
        </View>
      )}
    </Pressable>
  );
  if (!inert) return button;
  return (
    <View className="gap-1">
      {button}
      <Text className="font-sans text-body font-regular text-muted-foreground">
        {disabledReason}
      </Text>
    </View>
  );
}

/**
 * A button that navigates, as a `link`: empty states, placeholders and next steps.
 * In a row, `accessibleName` names it by the row's subject behind a short label.
 */
export function ButtonLink({
  href,
  label: text,
  accessibleName,
  variant = "secondary",
}: {
  href: Href;
  label: string;
  accessibleName?: string;
  variant?: ButtonVariant;
}) {
  return (
    <Link href={href} asChild>
      <Pressable role="link" aria-label={accessibleName} className={box(variant)}>
        <Text className={label(variant)}>{text}</Text>
      </Pressable>
    </Link>
  );
}

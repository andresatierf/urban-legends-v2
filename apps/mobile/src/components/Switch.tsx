import { Switch as NativeSwitch, type SwitchProps } from "react-native";
import { useThemeColors } from "../theme/colors";

// React Native's Switch with its track and thumb tinted from the tokens: the
// accent track when on, the `--input` boundary (≥ 3:1) when off.
export function Switch(props: SwitchProps) {
  const colors = useThemeColors();
  return (
    <NativeSwitch
      trackColor={{ false: colors["--input"], true: colors["--primary"] }}
      ios_backgroundColor={colors["--input"]}
      thumbColor={colors["--primary-foreground"]}
      {...props}
    />
  );
}

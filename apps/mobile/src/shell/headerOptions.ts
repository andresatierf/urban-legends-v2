import { FONT_FAMILY } from "../theme/fonts";
import { useThemeColors } from "../theme/colors";

/**
 * The navigator headers' chrome, shared by the tabs and the pushed screens: colours
 * read from the tokens, and the title in the app's family at semibold (native header
 * props take style objects, not classes).
 */
export function useHeaderOptions() {
  const colors = useThemeColors();
  return {
    headerStyle: { backgroundColor: colors["--background"] },
    headerTintColor: colors["--foreground"],
    headerTitleStyle: { fontFamily: FONT_FAMILY, fontWeight: "600" as const },
    headerBackTitleStyle: { fontFamily: FONT_FAMILY },
  };
}

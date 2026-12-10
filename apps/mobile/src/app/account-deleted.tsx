import { m } from "@urban-legends/i18n";
import { Text, View } from "react-native";

// Reached only through the (app) gate, which marks the account deleted and then
// signs the User out of Clerk.
export default function AccountDeleted() {
  return (
    <View className="flex-1 justify-center gap-2 bg-background p-6">
      <Text
        accessibilityRole="header"
        className="font-sans text-heading font-semibold text-foreground"
      >
        {m["session.accountDeletedTitle"]()}
      </Text>
      <Text className="font-sans font-regular text-muted-foreground">
        {m["session.accountDeletedBody"]()}
      </Text>
    </View>
  );
}

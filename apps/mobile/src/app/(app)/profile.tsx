import { m } from "@urban-legends/i18n";
import { View } from "react-native";
import { EmptyState } from "../../components/EmptyState";
import { LinkButton } from "../../components/LinkButton";
import { UserIdentity } from "../../components/UserIdentity";
import { useSession } from "../../session/session";

// A placeholder until the Profile and Settings screens land.
export default function Profile() {
  const session = useSession();

  return (
    <View className="flex-1 bg-background">
      {session.state === "signedIn" && (
        <View className="px-6 pt-6">
          <UserIdentity user={session.viewer.user} />
        </View>
      )}
      <EmptyState
        title={m["shell.profile"]()}
        body={m["shell.comingSoon"]()}
        actions={<LinkButton href="/switch-competition" label={m["shell.switchCompetition"]()} />}
      />
    </View>
  );
}

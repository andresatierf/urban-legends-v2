import { api } from "@urban-legends/backend/api";
import type { Id } from "@urban-legends/backend/dataModel";
import { isNotificationKind } from "@urban-legends/domain";
import { useMutation } from "convex/react";
import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { useEffect, useEffectEvent, useRef } from "react";
import { Platform } from "react-native";
import { useTelemetry } from "../telemetry/TelemetryProvider";
import { notificationHref } from "./href";
import { useNotificationNavigation } from "./useNotificationNavigation";

// A push that lands while the app is open shows as a banner and in the list, silently.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

/**
 * Registers this device's Expo push token for the signed-in User, asking for
 * permission only while it is undetermined. Runs once per mount, so signing in
 * as another User registers again. Any failure, such as a build with no EAS
 * projectId, is a warning: the app works without push.
 */
export function usePushRegistration(): void {
  const registerPushToken = useMutation(api.notifications.registerPushToken);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void (async () => {
      try {
        let { status } = await Notifications.getPermissionsAsync();
        if (status === "undetermined") ({ status } = await Notifications.requestPermissionsAsync());
        if (status !== "granted") return;
        // Android needs a channel before it hands out a token.
        if (Platform.OS === "android") {
          await Notifications.setNotificationChannelAsync("default", {
            name: "default",
            importance: Notifications.AndroidImportance.DEFAULT,
          });
        }
        const projectId = easProjectId();
        if (projectId === undefined) {
          console.warn("Push notifications are off: this build has no EAS projectId.");
          return;
        }
        const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
        await registerPushToken({ token: data });
      } catch (error) {
        console.warn("Push notifications are off: registering this device failed.", error);
      }
    })();
  }, [registerPushToken]);
}

function easProjectId(): string | undefined {
  const projectId: unknown =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  return typeof projectId === "string" ? projectId : undefined;
}

/**
 * Routes a tapped push as an Inbox tap routes its row (docs/layouts/mobile.md §5):
 * the one that cold-started the app, then each one tapped while it runs. Only
 * the default action counts, and each notification is handled once.
 */
export function usePushBridge(): void {
  const telemetry = useTelemetry();
  const navigate = useNotificationNavigation();
  const markRead = useMutation(api.notifications.markRead);
  // An effect event reads the latest of each, so the effect below subscribes
  // once: `navigate` changes with the selected Competition.
  const open = useEffectEvent(async (data: Record<string, unknown>) => {
    const { kind, competitionId } = data;
    // Never a kind this build does not know: it would be sent as is.
    if (isNotificationKind(kind)) {
      telemetry.capture("push_opened", {
        notification_kind: kind,
        ...(typeof competitionId === "string" && { competition_id: competitionId }),
      });
    }
    // A refused markRead still navigates: a tap always lands.
    if (typeof data.notificationId === "string") {
      await markRead({ notificationId: data.notificationId as Id<"notifications"> }).catch(
        () => {},
      );
    }
    navigate(notificationHref(data));
  });
  const handled = useRef(new Set<string>());

  useEffect(() => {
    const handle = async (response: Notifications.NotificationResponse | null) => {
      if (
        response === null ||
        response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER
      )
        return;
      const { identifier, content } = response.notification.request;
      if (handled.current.has(identifier)) return;
      handled.current.add(identifier);

      await open(content.data ?? {});
      await Notifications.clearLastNotificationResponseAsync().catch(() => {});
    };

    void handle(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => void handle(response),
    );
    return () => subscription.remove();
  }, []);
}

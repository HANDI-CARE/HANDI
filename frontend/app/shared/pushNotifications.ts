import { Capacitor } from "@capacitor/core";

const DEFAULT_CHANNEL_ID = "handi_default_channel";

async function ensureDefaultChannel(push: any): Promise<void> {
  try {
    const channel = {
      id: DEFAULT_CHANNEL_ID,
      name: "General Notifications",
      description: "General app notifications",
      importance: 4, // HIGH
      visibility: 1, // PUBLIC
      lights: true,
      vibration: true,
    };
    await push.createChannel(channel);
  } catch (error: any) {
    // Ignore if not supported or already exists
    // eslint-disable-next-line no-console
    console.debug("createChannel skipped:", error);
  }
}

export async function initPushNotifications(): Promise<void> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") {
    return; // only initialize on Android device
  }

  try {
    const { PushNotifications } = (await import(
      "@capacitor/push-notifications"
    )) as any;

    // Android 13+ permission flow
    let permStatus = await PushNotifications.checkPermissions();
    if (
      permStatus.receive === "prompt" ||
      permStatus.receive === "prompt-with-rationale"
    ) {
      permStatus = await PushNotifications.requestPermissions();
    }
    if (permStatus.receive !== "granted") {
      // eslint-disable-next-line no-console
      console.warn("Push permission not granted");
      return;
    }

    await ensureDefaultChannel(PushNotifications);

    // Register device for FCM token
    await PushNotifications.register();

    await PushNotifications.addListener("registration", (token: any) => {
      // TODO: send token.value to backend when API is ready
      // eslint-disable-next-line no-console
      console.info("FCM registration token:", token.value);
    });

    await PushNotifications.addListener("registrationError", (err: any) => {
      // eslint-disable-next-line no-console
      console.error("Push registration error:", err.error ?? err);
    });

    await PushNotifications.addListener(
      "pushNotificationReceived",
      (notification: any) => {
        // eslint-disable-next-line no-console
        console.log("Push notification received:", notification);
      }
    );

    await PushNotifications.addListener(
      "pushNotificationActionPerformed",
      (notification: any) => {
        // eslint-disable-next-line no-console
        console.log(
          "Push notification action performed:",
          notification.actionId,
          notification.inputValue
        );
      }
    );
  } catch (error: any) {
    // eslint-disable-next-line no-console
    console.error("Failed to initialize push notifications:", error);
  }
}

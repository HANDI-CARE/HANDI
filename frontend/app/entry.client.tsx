import { startTransition } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import { initPushNotifications } from "./shared/pushNotifications";

startTransition(() => {
  // Initialize Capacitor Push Notifications on Android (no-op on web/iOS here)
  initPushNotifications();

  hydrateRoot(
    document,
    // <StrictMode>
    <HydratedRouter />
    // </StrictMode>
  );
});

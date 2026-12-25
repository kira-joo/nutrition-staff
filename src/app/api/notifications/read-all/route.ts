import { createPutRoute } from "src/server/core/route-factories";
import { NOTIFICATION_FEED_PERMISSIONS } from "src/server/notifications/notification-policy";
import { markAllStaffNotificationsRead } from "src/server/notifications/staff-notifications";

export const dynamic = "force-dynamic";

export const PUT = createPutRoute({
  auth: { permissions: NOTIFICATION_FEED_PERMISSIONS },
  handler: async ({ user }) => markAllStaffNotificationsRead(user),
});

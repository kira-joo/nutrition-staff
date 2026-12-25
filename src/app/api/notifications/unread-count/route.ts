import { createGetRoute } from "src/server/core/route-factories";
import { NOTIFICATION_FEED_PERMISSIONS } from "src/server/notifications/notification-policy";
import { countUnreadStaffNotifications } from "src/server/notifications/staff-notifications";

export const dynamic = "force-dynamic";

export const GET = createGetRoute({
  auth: { permissions: NOTIFICATION_FEED_PERMISSIONS },
  handler: async ({ user }) => ({ unread: await countUnreadStaffNotifications(user) }),
});

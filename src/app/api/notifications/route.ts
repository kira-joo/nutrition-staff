import { createGetRoute } from "src/server/core/route-factories";
import { ListNotificationsQueryDto } from "src/server/notifications/dto/list-notifications-query.dto";
import { NOTIFICATION_FEED_PERMISSIONS } from "src/server/notifications/notification-policy";
import { listStaffNotifications } from "src/server/notifications/staff-notifications";

export const dynamic = "force-dynamic";

// No POST — a notice is only ever raised by the event it announces.
export const GET = createGetRoute({
  query: ListNotificationsQueryDto,
  auth: { permissions: NOTIFICATION_FEED_PERMISSIONS },
  handler: async ({ query, user }) => listStaffNotifications(user, query),
});

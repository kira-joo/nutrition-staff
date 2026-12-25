import { createPutRoute } from "src/server/core/route-factories";
import { FindNotificationParamsDto } from "src/server/notifications/dto/find-notification-params.dto";
import { NOTIFICATION_FEED_PERMISSIONS } from "src/server/notifications/notification-policy";
import { markStaffNotificationRead } from "src/server/notifications/staff-notifications";

export const dynamic = "force-dynamic";

export const PUT = createPutRoute({
  params: FindNotificationParamsDto,
  auth: { permissions: NOTIFICATION_FEED_PERMISSIONS },
  handler: async ({ params, user }) => markStaffNotificationRead(user, params.id),
});

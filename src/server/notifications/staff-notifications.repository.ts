import { createMongooseRepository } from "@kira-joo/backend-toolkit-mongoose";
import { StaffNotificationModel } from "src/server/notifications/staff-notification.schema";

export const staffNotificationRepository = createMongooseRepository({
  model: StaffNotificationModel,
  entityName: "Notification",
});

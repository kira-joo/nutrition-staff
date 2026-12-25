import { hasRequiredPermissions, NotFoundError, type AuthUser } from "@kira-joo/backend-toolkit-core";
import { SortOrder, type PaginatedResponse } from "@kira-joo/toolkit-common";
import mongoose from "mongoose";
import type { StaffNotificationType } from "src/common/enums";
import type { ListNotificationsQueryDto } from "src/server/notifications/dto/list-notifications-query.dto";
import { notificationTypesVisibleTo } from "src/server/notifications/notification-policy";
import { StaffNotificationModel } from "src/server/notifications/staff-notification.schema";
import { staffNotificationRepository } from "src/server/notifications/staff-notifications.repository";

export interface StaffNotificationView {
  _id: string;
  type: StaffNotificationType;
  title: string;
  body?: string;
  link: string;
  at: Date;
  read: boolean;
}

const readerId = (reader: AuthUser) => new mongoose.Types.ObjectId(String(reader._id));

const visibleTypes = (reader: AuthUser) =>
  notificationTypesVisibleTo((permission) => hasRequiredPermissions(reader, [permission]));

export async function listStaffNotifications(
  reader: AuthUser,
  query: ListNotificationsQueryDto,
): Promise<PaginatedResponse<StaffNotificationView>> {
  const me = readerId(reader);
  const { page, limit, unread } = query;

  const result = await staffNotificationRepository.findAllAndCountPublic({
    query: { page, limit, sortBy: "at", sortOrder: SortOrder.DESC },
    where: {
      type: { $in: visibleTypes(reader) },
      ...(unread === "true" ? { readBy: { $ne: me } } : {}),
    },
  });

  return {
    ...result,
    // `readBy` holds colleagues' ids — reduced to the caller's own state, never returned.
    data: result.data.map(({ _id, type, title, body, link, at, readBy }) => ({
      _id: String(_id),
      type,
      title,
      body,
      link,
      at,
      read: readBy.some((id) => String(id) === String(me)),
    })),
  };
}

export async function countUnreadStaffNotifications(reader: AuthUser): Promise<number> {
  return staffNotificationRepository.count({
    where: { type: { $in: visibleTypes(reader) }, readBy: { $ne: readerId(reader) } },
  });
}

/** 404 for a notice the caller may not see — its existence is not theirs to learn. */
export async function markStaffNotificationRead(reader: AuthUser, id: string): Promise<{ read: true }> {
  const result = await StaffNotificationModel.updateOne(
    { _id: id, type: { $in: visibleTypes(reader) } },
    { $addToSet: { readBy: readerId(reader) } },
  );
  if (result.matchedCount === 0) throw new NotFoundError("Notification was not found");
  return { read: true };
}

/** For the caller only. A direct Model call because the repository has no multi-document update. */
export async function markAllStaffNotificationsRead(reader: AuthUser): Promise<{ marked: number }> {
  const me = readerId(reader);
  const result = await StaffNotificationModel.updateMany(
    { type: { $in: visibleTypes(reader) }, readBy: { $ne: me } },
    { $addToSet: { readBy: me } },
  );
  return { marked: result.modifiedCount };
}

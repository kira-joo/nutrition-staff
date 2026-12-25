import {
  MethodType,
  type Endpoint,
  type PaginatedResponse,
  type PaginationQuery,
} from "@kira-joo/frontend-toolkit-core";
import type { StaffNotification } from "src/common/interfaces/staff-notification.interface";

export const getNotificationsEndpoint: Endpoint<{
  query: PaginationQuery & { unread?: "true" } & Record<string, unknown>;
  returnType: PaginatedResponse<StaffNotification>;
}> = { url: "/notifications", methodType: MethodType.GET };

export const getUnreadNotificationCountEndpoint: Endpoint<{ returnType: { unread: number } }> = {
  url: "/notifications/unread-count",
  methodType: MethodType.GET,
};

export const markNotificationReadEndpoint: Endpoint<{ params: { id: string }; returnType: { read: true } }> = {
  url: "/notifications/:id/read",
  methodType: MethodType.PUT,
};

export const markAllNotificationsReadEndpoint: Endpoint<{ returnType: { marked: number } }> = {
  url: "/notifications/read-all",
  methodType: MethodType.PUT,
};

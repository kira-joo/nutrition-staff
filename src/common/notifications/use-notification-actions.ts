"use client";

import { requester } from "@kira-joo/frontend-toolkit-core";
import { useQueryClient } from "@tanstack/react-query";
import {
  getNotificationsEndpoint,
  markAllNotificationsReadEndpoint,
  markNotificationReadEndpoint,
} from "src/common/api/notification.endpoints";
import type { StaffNotification } from "src/common/interfaces/staff-notification.interface";

/** Marking read, shared by the bell and the page. Each refreshes every notification query (list and count) and nothing else. */
export function useNotificationActions() {
  const queryClient = useQueryClient();

  const refresh = () =>
    queryClient.invalidateQueries({
      // `buildRequesterQueryKey` puts the endpoint's url second.
      predicate: ({ queryKey }) => String(queryKey[1]).startsWith(getNotificationsEndpoint.url),
    });

  return {
    /** Runs while the link it belongs to is already navigating, so a failure only leaves the notice unread. */
    async markRead(notification: StaffNotification): Promise<void> {
      if (notification.read) return;
      await requester(markNotificationReadEndpoint, { params: { id: notification._id } }).catch(() => undefined);
      await refresh();
    },
    async markAllRead(): Promise<void> {
      await requester(markAllNotificationsReadEndpoint).catch(() => undefined);
      await refresh();
    },
  };
}

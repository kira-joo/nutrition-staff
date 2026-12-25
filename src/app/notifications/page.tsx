"use client";

import { useRequesterQuery } from "@kira-joo/frontend-toolkit-core";
import { CustomButton, PageShell, QueryState } from "@kira-joo/frontend-toolkit-tailwind";
import { Bell } from "lucide-react";
import { useState } from "react";
import { getNotificationsEndpoint } from "src/common/api/notification.endpoints";
import { useNotificationActions } from "src/common/notifications/use-notification-actions";
import { NotificationItem } from "src/components/notifications/notification-item";

const PAGE_SIZE = 25;

/** The full feed, newest first. Opening a notice marks it read. */
export default function NotificationsPage() {
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const { markRead, markAllRead } = useNotificationActions();
  const query = useRequesterQuery({
    endpoint: getNotificationsEndpoint,
    options: { query: { page, limit: PAGE_SIZE, ...(unreadOnly ? { unread: "true" as const } : {}) } },
  });

  return (
    <PageShell
      icon={Bell}
      title="Notifications"
      description="New package requests, consultations and lecture sign-ups from the public website"
      actions={
        <>
          <CustomButton
            variant="outline"
            aria-pressed={unreadOnly}
            onClick={() => {
              setUnreadOnly((value) => !value);
              setPage(1);
            }}
          >
            {unreadOnly ? "Show all" : "Show unread only"}
          </CustomButton>
          <CustomButton variant="outline" onClick={() => void markAllRead()}>
            Mark all read
          </CustomButton>
        </>
      }
    >
      <QueryState query={query} entityName="Notifications">
        {(result) =>
          result.data.length === 0 ? (
            <p className="text-sm text-slate-500">{unreadOnly ? "Nothing unread." : "Nothing yet."}</p>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200 bg-white">
                {result.data.map((notification) => (
                  <NotificationItem
                    key={notification._id}
                    notification={notification}
                    onOpen={(opened) => void markRead(opened)}
                  />
                ))}
              </div>
              <nav aria-label="Pages" className="flex items-center justify-between gap-3">
                <CustomButton variant="outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
                  Newer
                </CustomButton>
                <span className="text-sm text-slate-500">
                  Page {page} of {result.totalPages ?? 1}
                </span>
                <CustomButton
                  variant="outline"
                  disabled={page >= (result.totalPages ?? 1)}
                  onClick={() => setPage((value) => value + 1)}
                >
                  Older
                </CustomButton>
              </nav>
            </div>
          )
        }
      </QueryState>
    </PageShell>
  );
}

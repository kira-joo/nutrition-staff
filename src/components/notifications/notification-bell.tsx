"use client";

import { useRequesterQuery } from "@kira-joo/frontend-toolkit-core";
import { Bell } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getNotificationsEndpoint, getUnreadNotificationCountEndpoint } from "src/common/api/notification.endpoints";
import { usePermissions } from "src/common/auth/use-permissions";
import { AppPermission } from "src/common/authorization/app-permission";
import type { StaffNotification } from "src/common/interfaces/staff-notification.interface";
import { bellLabel, unreadBadge } from "src/common/notifications/notification-display";
import { useNotificationActions } from "src/common/notifications/use-notification-actions";
import { AppRoute } from "src/common/routes/app-route";
import { NotificationItem } from "./notification-item";

const PANEL_SIZE = 8;

/** Same interval as the MIMORA console: each tick is a real request per open tab. A hidden tab never polls, and coming back to one refetches at once. */
const POLL_MS = 180_000;

/**
 * The bell on every page: an unread badge and a panel of the latest notices.
 * Shown to whoever may open the Consultation Requests page; the API enforces
 * the same permission.
 *
 * `SideNavLayout` has no slot for page-wide controls, so this brings its own:
 * below `md` it sits inside the layout's fixed-height mobile bar, opposite the
 * menu trigger; from `md` up it is a bar that stays put while the page scrolls.
 */
export function NotificationBell() {
  const { can } = usePermissions();
  if (!can(AppPermission.CONSULTATION_REQUEST.READ)) return null;
  return (
    <div className="fixed end-4 top-0 z-30 flex h-12 items-center md:sticky md:end-auto md:w-full md:justify-end md:border-b md:border-slate-200 md:bg-white md:px-8">
      <BellWithPanel />
    </div>
  );
}

function BellWithPanel() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const { markRead, markAllRead } = useNotificationActions();

  const count = useRequesterQuery({
    endpoint: getUnreadNotificationCountEndpoint,
    queryOptions: {
      refetchInterval: POLL_MS,
      refetchIntervalInBackground: false,
      refetchOnWindowFocus: true,
      meta: { skipErrorToast: true },
    },
  });
  const unread = count.data?.unread ?? 0;
  const badge = unreadBadge(unread);

  const list = useRequesterQuery({
    endpoint: getNotificationsEndpoint,
    options: { query: { page: 1, limit: PANEL_SIZE } },
    queryOptions: { enabled: open, meta: { skipErrorToast: true } },
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function openNotice(notification: StaffNotification) {
    setOpen(false);
    void markRead(notification);
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        aria-label={bellLabel(unread)}
        aria-expanded={open}
        aria-controls="notification-panel"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-md px-2 text-slate-700 transition-colors hover:bg-slate-100"
      >
        <Bell aria-hidden="true" className="h-5 w-5" />
        {badge ? (
          <span
            aria-hidden="true"
            className="min-w-5 rounded-full bg-red-600 px-1.5 text-center text-xs font-semibold leading-5 text-white"
          >
            {badge}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          id="notification-panel"
          role="region"
          aria-label="Notifications"
          className="absolute end-0 top-full mt-1 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2">
            <h2 className="text-sm font-semibold">Notifications</h2>
            <button
              type="button"
              onClick={() => void markAllRead()}
              disabled={unread === 0}
              className="text-xs font-medium underline underline-offset-2 disabled:no-underline disabled:opacity-50"
            >
              Mark all read
            </button>
          </div>
          <div className="max-h-[60dvh] divide-y divide-slate-100 overflow-y-auto">
            {list.isLoading ? <p className="px-4 py-4 text-sm text-slate-500">Loading…</p> : null}
            {list.isError ? (
              <p role="alert" className="px-4 py-4 text-sm text-slate-500">
                Could not load notifications.
              </p>
            ) : null}
            {list.data?.data.length === 0 ? (
              <p className="px-4 py-4 text-sm text-slate-500">
                Nothing yet. New package requests, consultations and lecture sign-ups show up here.
              </p>
            ) : null}
            {list.data?.data.map((notification) => (
              <NotificationItem key={notification._id} notification={notification} onOpen={openNotice} />
            ))}
          </div>
          <Link
            href={AppRoute.notifications}
            onClick={() => setOpen(false)}
            className="flex h-10 items-center justify-center border-t border-slate-200 text-xs font-medium underline underline-offset-2"
          >
            View all notifications
          </Link>
        </div>
      ) : null}
    </div>
  );
}

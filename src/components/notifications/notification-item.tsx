"use client";

import { DateText } from "@kira-joo/frontend-toolkit-tailwind";
import Link from "next/link";
import type { StaffNotification } from "src/common/interfaces/staff-notification.interface";
import { NOTIFICATION_KIND } from "src/common/notifications/notification-display";

export interface NotificationItemProps {
  notification: StaffNotification;
  onOpen: (notification: StaffNotification) => void;
}

/** One notice as a single link to its request. Unread is a word and a weight, not only a colour; the title is a visitor's name, so `dir="auto"`. */
export function NotificationItem({ notification, onOpen }: NotificationItemProps) {
  const { label, icon: Icon } = NOTIFICATION_KIND[notification.type];

  return (
    <Link
      href={notification.link}
      onClick={() => onOpen(notification)}
      className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
    >
      <Icon aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
      <span className="min-w-0 flex-1 text-sm">
        <span className="flex flex-wrap items-baseline gap-x-2 text-xs">
          <span className="text-slate-500">{label}</span>
          {notification.read ? null : <span className="font-semibold text-red-600">Unread</span>}
        </span>
        <span dir="auto" className={`block break-words ${notification.read ? "" : "font-semibold"}`}>
          {notification.title}
        </span>
        {notification.body ? <span className="block break-words text-slate-500">{notification.body}</span> : null}
        <DateText value={notification.at} className="block text-xs text-slate-500" />
      </span>
    </Link>
  );
}

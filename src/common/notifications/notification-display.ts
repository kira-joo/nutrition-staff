import { Headphones, MessageSquareText, Package, type LucideIcon } from "lucide-react";
import { StaffNotificationType } from "src/common/enums";

/** Each kind's icon and label — always shown together, so colour carries nothing on its own. */
export const NOTIFICATION_KIND: Record<StaffNotificationType, { label: string; icon: LucideIcon }> = {
  [StaffNotificationType.PACKAGE_REQUESTED]: { label: "Package request", icon: Package },
  [StaffNotificationType.CONSULTATION_REQUESTED]: { label: "Consultation request", icon: MessageSquareText },
  [StaffNotificationType.CONTENT_SIGNUP]: { label: "Lecture sign-up", icon: Headphones },
};

/** Nothing at zero, and a cap so a backlog never widens the bar. */
export function unreadBadge(unread: number): string | null {
  if (unread <= 0) return null;
  return unread > 99 ? "99+" : String(unread);
}

/** The count is in the accessible name, so the badge is not its only carrier. */
export function bellLabel(unread: number): string {
  return unread <= 0 ? "Notifications, none unread" : `Notifications, ${unread > 99 ? "more than 99" : unread} unread`;
}

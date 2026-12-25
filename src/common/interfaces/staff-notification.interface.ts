import { StaffNotificationType } from "../enums";

/** One in-app notice, as `GET /api/notifications` answers it. `read` is the signed-in staff member's own state. */
export interface StaffNotification {
  _id: string;
  type: StaffNotificationType;
  /** Who submitted — content, so it may be Arabic. */
  title: string;
  body?: string;
  /** A route in this app, never an absolute URL. */
  link: string;
  at: string;
  read: boolean;
}

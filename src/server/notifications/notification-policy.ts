import { ConsultationRequestIntent, StaffNotificationType } from "src/common/enums";
import { AppPermission } from "src/server/core/authorization/authorization-registry";

/**
 * The permission that lets a staff member see each kind of notice — always the
 * permission on the record it announces, so the feed is never a way round it.
 * Deliberately no separate "Notification" permission: whoever may open the
 * Consultation Requests page gets the bell, with no role to edit first.
 */
export const NOTIFICATION_TYPE_PERMISSION: Readonly<Record<StaffNotificationType, string>> = {
  [StaffNotificationType.CONSULTATION_REQUESTED]: AppPermission.CONSULTATION_REQUEST.READ,
  [StaffNotificationType.PACKAGE_REQUESTED]: AppPermission.CONSULTATION_REQUEST.READ,
  [StaffNotificationType.CONTENT_SIGNUP]: AppPermission.CONSULTATION_REQUEST.READ,
};

/** Holding any one of these opens the feed; `notificationTypesVisibleTo` then decides what is in it. */
export const NOTIFICATION_FEED_PERMISSIONS: string[] = [...new Set(Object.values(NOTIFICATION_TYPE_PERMISSION))];

export function notificationTypesVisibleTo(can: (permission: string) => boolean): StaffNotificationType[] {
  return Object.values(StaffNotificationType).filter((type) => can(NOTIFICATION_TYPE_PERMISSION[type]));
}

const TYPE_FOR_INTENT: Readonly<Record<ConsultationRequestIntent, StaffNotificationType>> = {
  [ConsultationRequestIntent.CONSULTATION]: StaffNotificationType.CONSULTATION_REQUESTED,
  [ConsultationRequestIntent.PACKAGE_INQUIRY]: StaffNotificationType.PACKAGE_REQUESTED,
  [ConsultationRequestIntent.NEWSLETTER]: StaffNotificationType.CONTENT_SIGNUP,
};

export interface ConsultationRequestNoticeInput {
  _id: unknown;
  name: string;
  intent: ConsultationRequestIntent;
  packageKey?: string;
}

/**
 * The notice one public submission raises. The visitor's free-text message is
 * left out on purpose: it can hold health details, and the request page the
 * notice links to is where that belongs.
 */
export function buildConsultationRequestNotice(request: ConsultationRequestNoticeInput) {
  return {
    type: TYPE_FOR_INTENT[request.intent],
    title: request.name,
    body: request.packageKey ? `Package: ${request.packageKey}` : undefined,
    link: `/consultation-requests/${String(request._id)}`,
  };
}

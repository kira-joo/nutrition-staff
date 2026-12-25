import {
  buildConsultationRequestNotice,
  type ConsultationRequestNoticeInput,
} from "src/server/notifications/notification-policy";
import { STAFF_NOTIFICATION_RETENTION_MS } from "src/server/notifications/staff-notification.schema";
import { staffNotificationRepository } from "src/server/notifications/staff-notifications.repository";

/**
 * Raises the bell for one saved consultation request. Awaited, because work
 * left running after a serverless response may never finish — but it **never
 * throws**: the request is already stored, and a visitor must not see an error
 * (and submit twice) because a notice failed. Only the error's name is logged;
 * its message can quote the visitor's details.
 */
export async function notifyStaffOfConsultationRequest(request: ConsultationRequestNoticeInput): Promise<void> {
  try {
    const at = new Date();
    await staffNotificationRepository.save({
      ...buildConsultationRequestNotice(request),
      readBy: [],
      at,
      expiresAt: new Date(at.getTime() + STAFF_NOTIFICATION_RETENTION_MS),
    });
  } catch (error) {
    console.error(
      `[notifications] consultation request notice failed: ${error instanceof Error ? error.name : "unknown"}`,
    );
  }
}

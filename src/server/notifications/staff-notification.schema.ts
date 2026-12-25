import { createMongoModel, MongoField, MongoSchema } from "@kira-joo/backend-toolkit-mongoose";
import mongoose from "mongoose";
import { StaffNotificationType } from "src/common/enums";

/** A notice is a nudge, not a record — the consultation request it points at is the record — so it is kept for 90 days and then removed by MongoDB. */
export const STAFF_NOTIFICATION_RETENTION_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * One in-app notice for staff. Same shape as the MIMORA console's:
 *
 * - **One document per event, not per recipient.** Who may see it is decided
 *   when it is read (`notification-policy.ts`).
 * - **`readBy` is a per-staff set**, not a flag: one person clearing their bell
 *   must not clear it for a colleague.
 * - **Not an `EntityName`.** That enum generates CRUD permissions, and nobody
 *   creates, edits or deletes a notice.
 */
@MongoSchema({ timestamps: false })
export class StaffNotificationSchema {
  _id!: mongoose.Types.ObjectId;

  @MongoField({ type: String, enum: Object.values(StaffNotificationType), required: true })
  type!: StaffNotificationType;

  @MongoField({ type: String, required: true })
  title!: string;

  @MongoField({ type: String, required: false })
  body?: string;

  @MongoField({ type: String, required: true })
  link!: string;

  @MongoField({ type: [mongoose.Schema.Types.ObjectId], default: () => [] })
  readBy!: mongoose.Types.ObjectId[];

  @MongoField({ type: Date, required: true, index: true })
  at!: Date;

  /** TTL anchor: MongoDB deletes the document once this passes. */
  @MongoField({ type: Date, required: true, expires: 0 })
  expiresAt!: Date;
}

export const StaffNotificationModel = createMongoModel("StaffNotification", StaffNotificationSchema);

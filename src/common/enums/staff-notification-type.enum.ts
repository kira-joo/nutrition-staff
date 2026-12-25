/** What a staff notice announces — one value per `ConsultationRequestIntent`, so staff can tell a package request from a lecture sign-up at a glance. */
export enum StaffNotificationType {
  CONSULTATION_REQUESTED = "consultation_requested",
  PACKAGE_REQUESTED = "package_requested",
  /** The public site sends lecture registrations with the `newsletter` intent. */
  CONTENT_SIGNUP = "content_signup",
}

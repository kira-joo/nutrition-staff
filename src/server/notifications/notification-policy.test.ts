import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { ConsultationRequestIntent, StaffNotificationType } from "../../common/enums";
import { AppPermission } from "../core/authorization/authorization-registry";
import { buildConsultationRequestNotice, notificationTypesVisibleTo } from "./notification-policy";

describe("staff notification policy", () => {
  it("shows nothing to someone who may not read consultation requests", () => {
    expect(notificationTypesVisibleTo(() => false)).toEqual([]);
    expect(notificationTypesVisibleTo((permission) => permission === AppPermission.CLIENT.READ)).toEqual([]);
  });

  it("shows every kind to someone who may", () => {
    const can = (permission: string) => permission === AppPermission.CONSULTATION_REQUEST.READ;
    expect(notificationTypesVisibleTo(can)).toEqual(Object.values(StaffNotificationType));
  });

  it("names the visitor, the package and the request it opens, and never carries the message", () => {
    const request = {
      _id: "665f00000000000000000001",
      name: "سارة محمد",
      intent: ConsultationRequestIntent.PACKAGE_INQUIRY,
      packageKey: "vip",
      message: "private",
    };
    const notice = buildConsultationRequestNotice(request);
    expect(notice).toEqual({
      type: StaffNotificationType.PACKAGE_REQUESTED,
      title: "سارة محمد",
      body: "Package: vip",
      link: "/consultation-requests/665f00000000000000000001",
    });
  });
});

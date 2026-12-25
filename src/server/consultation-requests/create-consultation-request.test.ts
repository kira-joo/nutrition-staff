import "reflect-metadata";
import { ConflictError } from "@kira-joo/backend-toolkit-core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConsultationRequestIntent, StaffNotificationType } from "src/common/enums";

/**
 * The real submission flow and the real notice, over faked storage: what is
 * asserted is which submissions reach staff, not how MongoDB stores them.
 */
const { saveRequest, saveNotice, createClient } = vi.hoisted(() => ({
  saveRequest: vi.fn(),
  saveNotice: vi.fn(),
  createClient: vi.fn(),
}));

vi.mock("src/server/consultation-requests/consultation-requests.repository", () => ({
  consultationRequestRepository: { save: saveRequest },
}));
vi.mock("src/server/notifications/staff-notifications.repository", () => ({
  staffNotificationRepository: { save: saveNotice },
}));
vi.mock("src/server/notifications/staff-notification.schema", () => ({ STAFF_NOTIFICATION_RETENTION_MS: 1000 }));
vi.mock("src/server/clients/client-profiles.repository", () => ({
  clientProfileRepository: { update: vi.fn(), findOne: vi.fn().mockResolvedValue({ tags: [] }) },
}));
vi.mock("src/server/clients/create-client", () => ({ createClient }));
vi.mock("src/server/clients/attach-client-profile", () => ({ attachClientProfile: vi.fn() }));

const { createConsultationRequest } = await import("./create-consultation-request");

const body = {
  name: "سارة محمد",
  phone: "01001234567",
  intent: ConsultationRequestIntent.PACKAGE_INQUIRY,
  packageKey: "vip",
  message: "private",
};

beforeEach(() => {
  vi.clearAllMocks();
  createClient.mockResolvedValue({ _id: "profile", userId: "user" });
  saveRequest.mockImplementation(async (row: object) => ({ _id: "request", ...row }));
  saveNotice.mockResolvedValue({});
});

describe("createConsultationRequest and the staff notice", () => {
  it("raises one notice that opens the saved request", async () => {
    await createConsultationRequest(body, "ip-new");
    expect(saveNotice).toHaveBeenCalledTimes(1);
    expect(saveNotice.mock.calls[0][0]).toMatchObject({
      type: StaffNotificationType.PACKAGE_REQUESTED,
      title: "سارة محمد",
      body: "Package: vip",
      link: "/consultation-requests/request",
      readBy: [],
    });
  });

  it("raises one for a returning lead too", async () => {
    createClient.mockRejectedValue(
      new ConflictError("exists", { existingUserId: "user", hasClientProfile: true, clientProfileId: "profile" }),
    );
    await createConsultationRequest(body, "ip-returning");
    expect(saveNotice).toHaveBeenCalledTimes(1);
  });

  it("still accepts the submission when the notice cannot be written", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    saveNotice.mockRejectedValue(new Error("db down for سارة محمد"));
    await expect(createConsultationRequest(body, "ip-notice-down")).resolves.toEqual({ success: true });
    expect(saveRequest).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0][0])).not.toContain("سارة");
    log.mockRestore();
  });

  it("raises nothing for a bot caught by the honeypot", async () => {
    await createConsultationRequest({ ...body, website: "spam" }, "ip-bot");
    expect(saveRequest).not.toHaveBeenCalled();
    expect(saveNotice).not.toHaveBeenCalled();
  });

  it("limits each visitor on their own: a sixth from one address is dropped, another address is not", async () => {
    for (let i = 0; i < 6; i += 1) await createConsultationRequest(body, "ip-busy");
    expect(saveRequest).toHaveBeenCalledTimes(5);
    await createConsultationRequest(body, "ip-other");
    expect(saveRequest).toHaveBeenCalledTimes(6);
  });
});

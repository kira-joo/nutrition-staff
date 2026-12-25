import { requester, useRequesterQuery } from "@kira-joo/frontend-toolkit-core";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  getNotificationsEndpoint,
  markAllNotificationsReadEndpoint,
  markNotificationReadEndpoint,
} from "src/common/api/notification.endpoints";
import { StaffNotificationType } from "src/common/enums";
import { NotificationBell } from "./notification-bell";

let allowed = true;
let unread = 1;

const notice = {
  _id: "n1",
  type: StaffNotificationType.PACKAGE_REQUESTED,
  title: "سارة محمد",
  body: "Package: vip",
  link: "/consultation-requests/r1",
  at: "2026-12-25T01:00:00.000Z",
  read: false,
};

vi.mock("src/common/auth/use-permissions", () => ({ usePermissions: () => ({ can: () => allowed }) }));
// `next/link` needs the app router's context; a plain anchor is all these tests look at.
vi.mock("next/link", () => ({
  default: ({ href, onClick, children }: { href: string; onClick?: () => void; children: ReactNode }) => (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onClick?.();
      }}
    >
      {children}
    </a>
  ),
}));
vi.mock("@kira-joo/frontend-toolkit-core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@kira-joo/frontend-toolkit-core")>()),
  requester: vi.fn(),
  useRequesterQuery: vi.fn(),
}));

function renderBell() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <NotificationBell />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  allowed = true;
  unread = 1;
  vi.mocked(requester).mockReset().mockResolvedValue(undefined);
  vi.mocked(useRequesterQuery).mockImplementation((({ endpoint }: { endpoint: unknown }) => ({
    data: endpoint === getNotificationsEndpoint ? { data: [notice], total: 1 } : { unread },
    isLoading: false,
    isError: false,
  })) as never);
});

describe("NotificationBell", () => {
  it("renders nothing for someone who may not read consultation requests", () => {
    allowed = false;
    expect(renderBell().container).toBeEmptyDOMElement();
  });

  it("carries the unread count in its name, and opens to the latest notices", () => {
    renderBell();
    expect(screen.queryByText("سارة محمد")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    expect(screen.getByRole("link", { name: /سارة محمد/ })).toHaveAttribute("href", "/consultation-requests/r1");
    expect(screen.getByRole("link", { name: "View all notifications" })).toHaveAttribute("href", "/notifications");
  });

  it("marks a notice read and closes when it is opened", async () => {
    renderBell();
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    fireEvent.click(screen.getByRole("link", { name: /سارة محمد/ }));
    await waitFor(() => expect(requester).toHaveBeenCalledWith(markNotificationReadEndpoint, { params: { id: "n1" } }));
    expect(screen.queryByText("سارة محمد")).toBeNull();
  });

  it("marks everything read, and only when something is unread", async () => {
    const { unmount } = renderBell();
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    fireEvent.click(screen.getByRole("button", { name: "Mark all read" }));
    await waitFor(() => expect(requester).toHaveBeenCalledWith(markAllNotificationsReadEndpoint));
    unmount();

    unread = 0;
    renderBell();
    fireEvent.click(screen.getByRole("button", { name: "Notifications, none unread" }));
    expect(screen.getByRole("button", { name: "Mark all read" })).toBeDisabled();
  });

  it("closes on Escape", () => {
    renderBell();
    fireEvent.click(screen.getByRole("button", { name: "Notifications, 1 unread" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByText("سارة محمد")).toBeNull();
  });
});

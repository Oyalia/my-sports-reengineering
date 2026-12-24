import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import {
  requireAdmin,
  requireAuth,
  requireOwnerOrAdmin,
  requireRole,
} from "@/lib/auth/guards";

jest.mock("next-auth", () => ({
  getServerSession: jest.fn(),
}));

jest.mock("@/lib/auth", () => ({
  authOptions: {},
}));

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
    },
  },
}));

describe("RBAC Auth Guards", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when session is missing", async () => {
    (getServerSession as jest.Mock).mockResolvedValue(null);
    const res = await requireAuth();
    expect(res).toEqual({ ok: false, error: "Unauthorized", status: 401 });
  });

  it("returns 403 when non-admin calls requireAdmin", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({ user: { id: "u1" } });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: "u1",
      role: "USER",
      tier: "FREE",
      name: "Regular",
      email: "user@test.com",
    });

    const res = await requireAdmin();
    expect(res).toEqual({ ok: false, error: "Forbidden", status: 403 });
  });

  it("allows CONTENT_MANAGER for requireRole([ADMIN, CONTENT_MANAGER])", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({ user: { id: "cm1" } });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: "cm1",
      role: "CONTENT_MANAGER",
      tier: "FREE",
      name: "Editor",
      email: "cm@test.com",
    });

    const res = await requireRole(["ADMIN", "CONTENT_MANAGER"]);
    expect(res.ok).toBe(true);
  });

  it("enforces ownership or admin privilege in requireOwnerOrAdmin", async () => {
    (getServerSession as jest.Mock).mockResolvedValue({ user: { id: "u1" } });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: "u1",
      role: "USER",
      tier: "FREE",
      name: "User",
      email: "u@test.com",
    });

    expect((await requireOwnerOrAdmin("u1")).ok).toBe(true);
    expect(await requireOwnerOrAdmin("u2")).toEqual({
      ok: false,
      error: "Forbidden",
      status: 403,
    });
  });
});

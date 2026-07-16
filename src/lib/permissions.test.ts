import { describe, it, expect, vi, beforeEach } from "vitest";
import { isOfficer, canManageRoles, ROLE_LABELS } from "@/lib/permissions";

describe("permissions", () => {
  describe("isOfficer", () => {
    it("returns true for PRESIDENT", () => {
      expect(isOfficer("PRESIDENT")).toBe(true);
    });

    it("returns true for VICE_PRESIDENT", () => {
      expect(isOfficer("VICE_PRESIDENT")).toBe(true);
    });

    it("returns true for SECRETARY", () => {
      expect(isOfficer("SECRETARY")).toBe(true);
    });

    it("returns true for TREASURER", () => {
      expect(isOfficer("TREASURER")).toBe(true);
    });

    it("returns true for OFFICER", () => {
      expect(isOfficer("OFFICER")).toBe(true);
    });

    it("returns false for MEMBER", () => {
      expect(isOfficer("MEMBER")).toBe(false);
    });
  });

  describe("canManageRoles", () => {
    it("returns true for PRESIDENT", () => {
      expect(canManageRoles("PRESIDENT")).toBe(true);
    });

    it("returns true for VICE_PRESIDENT", () => {
      expect(canManageRoles("VICE_PRESIDENT")).toBe(true);
    });

    it("returns false for SECRETARY", () => {
      expect(canManageRoles("SECRETARY")).toBe(false);
    });

    it("returns false for TREASURER", () => {
      expect(canManageRoles("TREASURER")).toBe(false);
    });

    it("returns false for OFFICER", () => {
      expect(canManageRoles("OFFICER")).toBe(false);
    });

    it("returns false for MEMBER", () => {
      expect(canManageRoles("MEMBER")).toBe(false);
    });
  });

  describe("ROLE_LABELS", () => {
    it("has correct labels for all roles", () => {
      expect(ROLE_LABELS.PRESIDENT).toBe("President");
      expect(ROLE_LABELS.VICE_PRESIDENT).toBe("Vice President");
      expect(ROLE_LABELS.SECRETARY).toBe("Secretary");
      expect(ROLE_LABELS.TREASURER).toBe("Treasurer");
      expect(ROLE_LABELS.OFFICER).toBe("Officer");
      expect(ROLE_LABELS.MEMBER).toBe("Member");
    });
  });
});

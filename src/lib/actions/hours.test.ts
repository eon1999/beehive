import { describe, it, expect, vi, beforeEach } from "vitest";
import { toCSV } from "@/lib/utils/csv";

describe("hours actions - CSV helpers", () => {
  describe("toCSV", () => {
    it("converts simple array to CSV", () => {
      const rows = [
        ["Name", "Age"],
        ["John", "30"],
        ["Jane", "25"],
      ];
      expect(toCSV(rows)).toBe('"Name","Age"\n"John","30"\n"Jane","25"');
    });

    it("escapes double quotes", () => {
      const rows = [["Quote"], ['He said "Hello"']];
      expect(toCSV(rows)).toBe('"Quote"\n"He said ""Hello"""');
    });

    it("handles empty strings", () => {
      const rows = [["A", "B"], ["", ""]];
      expect(toCSV(rows)).toBe('"A","B"\n"",""');
    });

    it("handles commas in values", () => {
      const rows = [["Value"], ["Hello, World"]];
      expect(toCSV(rows)).toBe('"Value"\n"Hello, World"');
    });
  });
});

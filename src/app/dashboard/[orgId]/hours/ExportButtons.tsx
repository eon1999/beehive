"use client";

import { useState } from "react";
import { exportMyHoursCSV, exportAllHoursCSV } from "@/lib/actions/hours";

interface ExportButtonsProps {
  orgId: string;
  isOfficer: boolean;
}

export function ExportButtons({ orgId, isOfficer }: ExportButtonsProps) {
  const [myExporting, setMyExporting] = useState(false);
  const [allExporting, setAllExporting] = useState(false);

  async function handleExportMyHours() {
    setMyExporting(true);
    try {
      const csv = await exportMyHoursCSV(orgId);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `my-hours-${new Date().toISOString().split("T")[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export hours. Please try again.");
    } finally {
      setMyExporting(false);
    }
  }

  async function handleExportAllHours() {
    setAllExporting(true);
    try {
      const csv = await exportAllHoursCSV(orgId);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `all-hours-${new Date().toISOString().split("T")[0]}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Export failed:", error);
      alert("Failed to export hours. Please try again.");
    } finally {
      setAllExporting(false);
    }
  }

  return (
    <div className="mb-6 flex flex-wrap gap-2">
      <button
        onClick={handleExportMyHours}
        disabled={myExporting}
        className="rounded border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-50"
      >
        {myExporting ? "Exporting..." : "Download my hours (CSV)"}
      </button>
      {isOfficer && (
        <button
          onClick={handleExportAllHours}
          disabled={allExporting}
          className="rounded border border-neutral-300 px-3 py-2 text-sm hover:bg-neutral-50 disabled:opacity-50"
        >
          {allExporting ? "Exporting..." : "Export all hours (CSV)"}
        </button>
      )}
    </div>
  );
}
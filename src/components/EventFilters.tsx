"use client";

import { useState } from "react";
import { FilterChip } from "./FilterChip";

type FilterTab = "upcoming" | "past" | "all";

interface EventFiltersProps {
  /** Initial active tab (used when parent is a Server Component) */
  defaultTab?: FilterTab;
  /** Optional callback for Client Component parents to react to tab changes */
  onTabChange?: (tab: FilterTab) => void;
}

export function EventFilters({ defaultTab = "upcoming", onTabChange }: EventFiltersProps) {
  const [activeTab, setActiveTab] = useState<FilterTab>(defaultTab);

  const handleTabChange = (tab: FilterTab) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  return (
    <div className="flex gap-2 mb-5" role="tablist" aria-label="Event filters">
      {(["upcoming", "past", "all"] as const).map((tab) => (
        <FilterChip
          key={tab}
          label={tab.charAt(0).toUpperCase() + tab.slice(1)}
          active={activeTab === tab}
          onClick={() => handleTabChange(tab)}
        />
      ))}
    </div>
  );
}
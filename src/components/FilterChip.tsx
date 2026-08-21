"use client";

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export function FilterChip({ label, active, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-4 py-2 rounded-full text-[13.5px] font-bold whitespace-nowrap transition-all ${
        active
          ? "bg-hive-bg-chip-active text-hive-text-primary border border-hive-bg-chip-border"
          : "bg-white text-hive-text-secondary border border-hive-border hover:bg-hive-bg-chip-hover"
      }`}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}
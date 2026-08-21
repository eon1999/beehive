"use client";

interface ChecklistItemProps {
  id: string;
  label: string;
  done: boolean;
  onToggle: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function ChecklistItem({ id, label, done, onToggle, onDelete }: ChecklistItemProps) {
  return (
    <div className="w-full flex items-center gap-3 p-3 rounded-[10px] hover:bg-hive-bg-row-hover transition-colors">
      <button
        type="button"
        onClick={() => onToggle(id)}
        className="flex-shrink-0 w-5 h-5 rounded-[6px] border-2 flex items-center justify-center font-extrabold text-[12px] text-white hover:opacity-90 transition-opacity"
        aria-pressed={done}
        aria-label={done ? "Mark incomplete" : "Mark complete"}
      >
        {done ? "✔" : ""}
      </button>
      <span
        className={`flex-1 text-body-sm truncate ${
          done
            ? "text-hive-text-tertiary line-through"
            : "text-hive-text-primary"
        }`}
      >
        {label}
      </span>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(id)}
          className="flex-shrink-0 p-1.5 rounded-[6px] hover:bg-hive-border-divider text-hive-text-tertiary transition-colors"
          aria-label="Delete item"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      )}
    </div>
  );
}
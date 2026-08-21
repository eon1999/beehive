"use client";

import { useState, FormEvent } from "react";
import { ChecklistItem } from "./ChecklistItem";

interface ChecklistItemData {
  id: string;
  label: string;
  done: boolean;
}

interface ChecklistSectionProps {
  items: ChecklistItemData[];
  onToggle?: (itemId: string, done: boolean) => void;
  onAdd?: (label: string) => void;
  onDelete?: (itemId: string) => void;
  onReorder?: (itemIds: string[]) => void;
}

export function ChecklistSection({
  items,
  onToggle,
  onAdd,
  onDelete,
  onReorder,
}: ChecklistSectionProps) {
  const [checklistItems, setChecklistItems] = useState(items);
  const [newItemLabel, setNewItemLabel] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const doneCount = checklistItems.filter((c) => c.done).length;
  const totalCount = checklistItems.length;
  const progressPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const handleToggle = (id: string) => {
    const item = checklistItems.find((c) => c.id === id);
    if (!item) return;
    const newDone = !item.done;
    setChecklistItems((prev) =>
      prev.map((c) => (c.id === id ? { ...c, done: newDone } : c))
    );
    onToggle?.(id, newDone);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const label = newItemLabel.trim();
    if (!label || !onAdd) return;
    onAdd(label);
    setNewItemLabel("");
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (!onDelete) return;
    setChecklistItems((prev) => prev.filter((c) => c.id !== id));
    onDelete(id);
  };

  return (
    <section className="card-lg p-5.5">
      <div className="flex items-center justify-between mb-2.5">
        <h2 className="text-card-title">Transition checklist</h2>
        <span className="text-[13.5px] font-bold text-hive-text-secondary">
          {doneCount} / {totalCount} done
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-[8px] bg-hive-border-divider rounded-full overflow-hidden mb-4">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${progressPct}%`, backgroundColor: "#F0A93E" }}
        />
      </div>

      {/* Checklist Items */}
      <div className="float-in space-y-1">
        {checklistItems.map((item) => (
          <ChecklistItem
            key={item.id}
            id={item.id}
            label={item.label}
            done={item.done}
            onToggle={handleToggle}
            onDelete={handleDelete}
          />
        ))}
      </div>

      {/* Add new item */}
      {(onAdd || onDelete) && (
        <form onSubmit={handleAdd} className="mt-3 flex gap-2">
          <input
            type="text"
            value={newItemLabel}
            onChange={(e) => setNewItemLabel(e.target.value)}
            onFocus={() => setIsAdding(true)}
            onBlur={() => setIsAdding(false)}
            placeholder="Add checklist item..."
            className="input flex-1"
            autoFocus={isAdding}
          />
          <button type="submit" className="btn-primary px-3 py-1.5 rounded-[9px] text-sm">
            Add
          </button>
        </form>
      )}
    </section>
  );
}
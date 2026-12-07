"use client";

import React, { useState } from "react";
import { CloseIcon, PlusIcon } from "@/components/shared/Icons";

interface TagInputProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  helperText?: string;
  error?: string;
  maxItems?: number;
  disabled?: boolean;
  chipVariant?: "blue" | "slate";
}

export function TagInput({
  label,
  items,
  onChange,
  placeholder = "Type an item and press Enter",
  helperText,
  error,
  maxItems = 30,
  disabled = false,
  chipVariant = "blue",
}: TagInputProps) {
  const [inputValue, setInputValue] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const inputId = label.toLowerCase().replace(/\s+/g, "-") + "-tag-input";

  const addItem = () => {
    const cleaned = inputValue.trim().replace(/\s+/g, " ");
    if (!cleaned) return;

    if (cleaned.length > 50) {
      setLocalError("Each entry must be 50 characters or fewer.");
      return;
    }

    if (items.length >= maxItems) {
      setLocalError(`You can add up to ${maxItems} entries.`);
      return;
    }

    const exists = items.some(
      (item) => item.toLowerCase() === cleaned.toLowerCase()
    );
    if (exists) {
      setLocalError(`"${cleaned}" is already added.`);
      return;
    }

    setLocalError(null);
    onChange([...items, cleaned]);
    setInputValue("");
  };

  const removeItem = (indexToRemove: number) => {
    setLocalError(null);
    onChange(items.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addItem();
    }
  };

  const chipStyles =
    chipVariant === "blue"
      ? "bg-blue-50 text-blue-700 border-blue-200/80"
      : "bg-slate-100 text-slate-800 border-slate-200";

  const displayedError = error || localError;

  return (
    <div className="space-y-2">
      <label
        htmlFor={inputId}
        className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
      >
        {label}
      </label>

      <div className="flex gap-2">
        <input
          id={inputId}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            if (localError) setLocalError(null);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="flex-1 rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 disabled:bg-slate-50"
        />
        <button
          type="button"
          onClick={addItem}
          disabled={disabled || !inputValue.trim()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:pointer-events-none"
        >
          <PlusIcon size={14} />
          <span>Add</span>
        </button>
      </div>

      {displayedError && (
        <p className="text-xs text-red-600 font-medium">{displayedError}</p>
      )}
      {!displayedError && helperText && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {items.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${chipStyles}`}
            >
              <span>{item}</span>
              <button
                type="button"
                onClick={() => removeItem(idx)}
                disabled={disabled}
                aria-label={`Remove ${item}`}
                className="rounded-full p-0.5 hover:bg-black/10 transition-colors focus:outline-none focus:ring-1 focus:ring-blue-600 disabled:opacity-50"
              >
                <CloseIcon size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400 italic pt-1">
          No entries added yet.
        </p>
      )}
    </div>
  );
}

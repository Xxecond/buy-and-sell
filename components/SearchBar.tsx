'use client';

import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SearchBarProps {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  className?: string;
  inputClassName?: string;
  autoFocus?: boolean;
  compact?: boolean;
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search products...',
  className = '',
  inputClassName = '',
  autoFocus = false,
  compact = false,
}: SearchBarProps) {
  const [internalValue, setInternalValue] = useState(value ?? '');

  useEffect(() => {
    if (value !== undefined) {
      setInternalValue(value);
    }
  }, [value]);

  const currentValue = value !== undefined ? value : internalValue;

  const handleChange = (nextValue: string) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }

    onChange?.(nextValue);
  };

  const handleSubmit = () => {
    onSubmit?.(currentValue.trim());
  };

  return (
    <div
      className={[
        'flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm transition focus-within:border-emerald-300 focus-within:ring-4 focus-within:ring-emerald-50',
        compact ? 'gap-2 px-3 py-2' : '',
        className,
      ].join(' ')}>
      <Search className={compact ? 'h-4 w-4 text-slate-400' : 'h-5 w-5 text-slate-400'} />

      <input
        autoFocus={autoFocus}
        type="search"
        value={currentValue}
        onChange={(event) => handleChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            handleSubmit();
          }
        }}
        placeholder={placeholder}
        className={[
          'min-w-0 flex-1 bg-transparent text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400',
          compact ? 'text-sm' : 'sm:text-base',
          inputClassName,
        ].join(' ')} />

      {currentValue.trim().length > 0 && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => handleChange('')}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

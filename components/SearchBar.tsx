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
        'flex items-center gap-3 rounded-xl bg-white px-3.5 py-2.5 shadow-sm transition focus-within:ring-2 focus-within:ring-emerald-400 focus-within:ring-offset-2 focus-within:ring-offset-white',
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
          'min-w-0 flex-1 bg-transparent font-medium text-slate-800 outline-none placeholder:text-slate-400',
          inputClassName,
        ].join(' ')} />
        </div>
  );
}

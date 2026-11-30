import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface GlassSelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

interface GlassSelectProps<T extends string = string> {
  id?: string;
  label?: string;
  labelIcon?: React.ReactNode;
  value: T;
  options: Array<GlassSelectOption<T>>;
  onChange: (value: T) => void;
  className?: string;
}

interface MenuCoords {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
}

export function GlassSelect<T extends string = string>({
  id,
  label,
  labelIcon,
  value,
  options,
  onChange,
  className = '',
}: GlassSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updateCoords = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 210 && spaceAbove > spaceBelow;

    setCoords({
      left: rect.left,
      width: rect.width,
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      maxHeight: Math.max(140, Math.min(272, openUp ? spaceAbove : spaceBelow)),
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    updateCoords();
  }, [open, updateCoords]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onReposition = () => updateCoords();

    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    window.addEventListener('scroll', onReposition, true);
    window.addEventListener('resize', onReposition);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
      window.removeEventListener('scroll', onReposition, true);
      window.removeEventListener('resize', onReposition);
    };
  }, [open, updateCoords]);

  const selected = options.find((opt) => opt.value === value) ?? options[0];

  const menu =
    open && coords && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={label ?? 'Select option'}
            style={{
              position: 'fixed',
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              top: coords.top !== undefined ? `${coords.top}px` : undefined,
              bottom: coords.bottom !== undefined ? `${coords.bottom}px` : undefined,
              maxHeight: `${coords.maxHeight}px`,
              zIndex: 90,
            }}
            className="rounded-2xl kimi-glass-panel p-1.5 overflow-y-auto kimi-no-scrollbar"
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#268AFF]/15 text-[var(--kimi-text-strong)]'
                      : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{opt.label}</div>
                    {opt.description && (
                      <div className="text-xs text-[var(--kimi-text-muted)] mt-0.5 leading-snug">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  {active && (
                    <Check className="w-4 h-4 text-[#268AFF] shrink-0" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )
      : null;

  return (
    <div className={`relative flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-medium text-[var(--kimi-text-secondary)] flex items-center gap-1.5"
        >
          {labelIcon}
          <span>{label}</span>
        </label>
      )}

      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`w-full rounded-xl bg-[var(--kimi-surface-subtle)] border px-3.5 py-2.5 text-left text-sm text-[var(--kimi-text-primary)] flex items-center justify-between gap-2 transition-colors cursor-pointer focus:outline-none ${
          open
            ? 'border-[#268AFF]/70 bg-[var(--kimi-surface-hover)]'
            : 'border-[var(--kimi-border-silver)] hover:bg-[var(--kimi-surface-hover)]'
        }`}
      >
        <span className="truncate font-medium">{selected?.label ?? value}</span>
        <ChevronDown
          className={`w-4 h-4 text-[var(--kimi-text-secondary)] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {menu}
    </div>
  );
}

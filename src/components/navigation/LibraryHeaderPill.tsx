import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  FolderPlus,
  LayoutGrid,
  List,
  ListFilter,
  MoreVertical,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AttachmentItem } from '../../types/app';

interface LibraryHeaderPillProps {
  compact?: boolean;
}

export const LibraryHeaderPill: React.FC<LibraryHeaderPillProps> = ({ compact = false }) => {
  const {
    uploadFile,
    showToast,
    libraryViewMode,
    setLibraryViewMode,
    libraryFilter,
    setLibraryFilter,
    librarySelectMode,
    setLibrarySelectMode,
    libraryShowTrash,
    setLibraryShowTrash,
    setLibraryFolderModalOpen,
  } = useApp();

  const [openMenu, setOpenMenu] = useState<'add' | 'more' | null>(null);
  const [filterSubmenu, setFilterSubmenu] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setFilterSubmenu(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setFilterSubmenu(false);
      }
    };
    if (openMenu) {
      document.addEventListener('mousedown', onOutside);
      window.addEventListener('keydown', onKey);
    }
    return () => {
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;

    let count = 0;
    for (const file of selected) {
      const isImage = file.type.startsWith('image/');
      const isTextLike =
        file.type.startsWith('text/') ||
        /\.(json|md|csv|txt|ts|tsx|js|jsx|html|css|yml|yaml|xml)$/i.test(file.name);

      const dataUrl = isImage
        ? await new Promise<string | undefined>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
            reader.onerror = () => resolve(undefined);
            reader.readAsDataURL(file);
          })
        : undefined;

      const textContent = isTextLike ? await file.text().catch(() => undefined) : undefined;

      const item: AttachmentItem = {
        id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl,
        textContent,
        createdAt: new Date().toISOString(),
        source: 'upload',
      };
      await uploadFile(item);
      count += 1;
    }

    setLibraryShowTrash(false);
    showToast(count === 1 ? 'File uploaded to Library' : `${count} files uploaded to Library`);
  };

  return (
    <div ref={containerRef} className="relative flex items-center shrink-0">
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt,.md,.json,.csv,.ts,.tsx,.js,.jsx"
        className="sr-only"
        aria-label="Upload files to Library"
        onChange={(e) => void handleFilesSelected(e)}
      />

      {/* Combined Glass Pill (+ and More) positioned in top header right */}
      <div
        className={`kimi-glass rounded-full flex items-center gap-0.5 ${
          compact ? 'h-10 px-1' : 'h-[46px] px-1.5'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setFilterSubmenu(false);
            setOpenMenu((m) => (m === 'add' ? null : 'add'));
          }}
          aria-label="Add to Library"
          aria-expanded={openMenu === 'add'}
          className={`${
            compact ? 'w-8 h-8' : 'w-9 h-9'
          } rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer`}
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => {
            setFilterSubmenu(false);
            setOpenMenu((m) => (m === 'more' ? null : 'more'));
          }}
          aria-label="Library options"
          aria-expanded={openMenu === 'more'}
          className={`${
            compact ? 'w-8 h-8' : 'w-9 h-9'
          } rounded-full flex items-center justify-center text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer`}
        >
          <MoreVertical className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </div>

      {/* '+' Popover Menu: Upload files / New folder */}
      {openMenu === 'add' && (
        <div
          role="menu"
          aria-label="Library add menu"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-52 rounded-3xl kimi-glass-sheet p-2 shadow-2xl space-y-0.5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpenMenu(null);
              fileInputRef.current?.click();
            }}
            className="w-full flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
          >
            <Upload className="w-[18px] h-[18px] text-[var(--kimi-text-primary)]" aria-hidden="true" />
            <span>Upload files</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpenMenu(null);
              setLibraryFolderModalOpen(true);
            }}
            className="w-full flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
          >
            <FolderPlus className="w-[18px] h-[18px] text-[var(--kimi-text-primary)]" aria-hidden="true" />
            <span>New folder</span>
          </button>
        </div>
      )}

      {/* '⋮' Popover Menu: View as list / Filter / Select / Trash */}
      {openMenu === 'more' && (
        <div
          role="menu"
          aria-label="Library options menu"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-56 rounded-3xl kimi-glass-sheet p-2 shadow-2xl space-y-0.5"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setLibraryViewMode(libraryViewMode === 'grid' ? 'list' : 'grid');
              setOpenMenu(null);
            }}
            className="w-full flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
          >
            {libraryViewMode === 'grid' ? (
              <>
                <List className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>View as list</span>
              </>
            ) : (
              <>
                <LayoutGrid className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>View as grid</span>
              </>
            )}
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => setFilterSubmenu((v) => !v)}
            className="w-full flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <ListFilter className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Filter</span>
            </span>
            {libraryFilter !== 'all' && (
              <span className="text-[11px] font-semibold uppercase text-[#268AFF]">
                {libraryFilter}
              </span>
            )}
          </button>

          {filterSubmenu && (
            <div className="px-2 pb-1.5 flex items-center gap-1">
              {(['all', 'images', 'documents'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    setLibraryFilter(kind);
                    setOpenMenu(null);
                    setFilterSubmenu(false);
                  }}
                  className={`flex-1 rounded-full py-1.5 text-[11px] font-medium capitalize cursor-pointer ${
                    libraryFilter === kind
                      ? 'bg-[#268AFF] text-white'
                      : 'bg-[var(--kimi-surface-subtle)] text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)]'
                  }`}
                >
                  {kind}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setLibrarySelectMode(!librarySelectMode);
              setOpenMenu(null);
            }}
            className="w-full flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-[15px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <CheckCircle2
                className={`w-[18px] h-[18px] ${librarySelectMode ? 'text-[#268AFF]' : ''}`}
                aria-hidden="true"
              />
              <span>Select</span>
            </span>
            {librarySelectMode && (
              <span className="text-[11px] font-semibold text-[#268AFF]">On</span>
            )}
          </button>

          <div className="my-1 border-t border-[var(--kimi-border-hairline)]" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setLibraryShowTrash(!libraryShowTrash);
              setLibrarySelectMode(false);
              setOpenMenu(null);
            }}
            className={`w-full flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-[15px] font-medium transition-colors cursor-pointer ${
              libraryShowTrash
                ? 'bg-[#268AFF]/15 text-[#268AFF]'
                : 'text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)]'
            }`}
          >
            <span className="flex items-center gap-3.5">
              <Trash2 className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Trash</span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

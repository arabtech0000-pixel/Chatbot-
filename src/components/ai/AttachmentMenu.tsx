import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Gauge,
  Image as ImageIcon,
  Paperclip,
  Puzzle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { AttachmentItem } from '../../types/app';
import { formatFileSize } from '../../utils/chatHelpers';

interface AttachmentMenuProps {
  open: boolean;
  onClose: () => void;
  onAttach: (files: AttachmentItem[]) => void;
}

export const AttachmentMenu: React.FC<AttachmentMenuProps> = ({
  open,
  onClose,
  onAttach,
}) => {
  const {
    files: libraryFiles,
    uploadFile,
    setModelAndMode,
    navigate,
    showToast,
  } = useApp();
  const [showLibraryPicker, setShowLibraryPicker] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [acceptFilter, setAcceptFilter] = useState('*/*');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) {
      setShowLibraryPicker(false);
      return;
    }
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open, onClose]);

  if (!open) return null;

  const triggerPick = (accept: string) => {
    setAcceptFilter(accept);
    requestAnimationFrame(() => {
      fileInputRef.current?.click();
    });
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    const processed: AttachmentItem[] = [];
    for (const file of selected.slice(0, 4)) {
      if (file.size > 6 * 1024 * 1024) {
        showToast(`${file.name} exceeds the 6 MB limit.`);
        continue;
      }

      const isText =
        file.type.startsWith('text/') ||
        /\.(txt|md|json|csv|ts|tsx|js|jsx|py|html|css|yml|yaml|xml)$/i.test(file.name);

      let textContent: string | undefined;
      let dataUrl: string | undefined;

      if (isText) {
        textContent = await file.text();
      } else {
        dataUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ''));
          reader.readAsDataURL(file);
        });
      }

      const item: AttachmentItem = {
        id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type || (isText ? 'text/plain' : 'application/octet-stream'),
        size: file.size,
        dataUrl,
        textContent,
        createdAt: new Date().toISOString(),
        source: 'upload',
      };

      const saved = await uploadFile(item);
      processed.push(saved);
    }

    if (processed.length > 0) {
      onAttach(processed);
      onClose();
    }
    e.target.value = '';
  };

  const itemBtnClass =
    'w-full flex items-center gap-3.5 rounded-2xl px-2 py-2 text-left text-[15.5px] font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] active:scale-[0.985] transition-all cursor-pointer';

  const iconCircleClass =
    'w-10 h-10 rounded-full bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-hairline)] flex items-center justify-center text-[var(--kimi-text-primary)] shrink-0';

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/25 sm:bg-transparent"
      />

      <div
        ref={containerRef}
        role="dialog"
        aria-label="Attachment options"
        className="absolute bottom-[calc(100%+12px)] left-0 z-50 w-[252px] sm:w-[264px] rounded-[28px] kimi-glass-sheet p-2 text-left max-h-[70vh] overflow-y-auto kimi-no-scrollbar"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={acceptFilter}
          onChange={(e) => void handleFilesSelected(e)}
          className="hidden"
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => void handleFilesSelected(e)}
          className="hidden"
        />

        {!showLibraryPicker ? (
          <div className="space-y-0.5">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className={itemBtnClass}
            >
              <span className={iconCircleClass}>
                <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Camera</span>
            </button>

            <button
              type="button"
              onClick={() => triggerPick('image/*')}
              className={itemBtnClass}
            >
              <span className={iconCircleClass}>
                <ImageIcon className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Photos</span>
            </button>

            <button
              type="button"
              onClick={() => triggerPick('*/*')}
              className={itemBtnClass}
            >
              <span className={iconCircleClass}>
                <Paperclip className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Files</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLibraryPicker(true)}
              className={`${itemBtnClass} justify-between`}
            >
              <span className="flex items-center gap-3.5 min-w-0">
                <span className={iconCircleClass}>
                  <FolderOpen className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className="truncate">Saved files</span>
              </span>
              <span className="inline-flex items-center gap-0.5 text-xs text-[var(--kimi-text-muted)] pr-1.5 shrink-0">
                <span className="tabular-nums">{libraryFiles.length}</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                navigate('plugins');
              }}
              className={itemBtnClass}
            >
              <span className={iconCircleClass}>
                <Puzzle className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Plugins</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setModelAndMode('k2-8-preview-high', 'deep');
                onClose();
                showToast('Think harder mode enabled');
              }}
              className={itemBtnClass}
            >
              <span className={iconCircleClass}>
                <Gauge className="w-[18px] h-[18px]" aria-hidden="true" />
              </span>
              <span>Think harder</span>
            </button>
          </div>
        ) : (
          <div className="p-1">
            <div className="flex items-center justify-between px-1.5 pb-2 border-b border-[var(--kimi-border-hairline)]">
              <button
                type="button"
                onClick={() => setShowLibraryPicker(false)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#268AFF] hover:underline cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
              <span className="text-xs font-medium text-[var(--kimi-text-secondary)]">
                Saved files
              </span>
            </div>
            <div className="mt-2 max-h-[220px] overflow-y-auto kimi-no-scrollbar space-y-1">
              {libraryFiles.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-[var(--kimi-text-muted)]">
                  No previously uploaded files yet.
                </p>
              ) : (
                libraryFiles.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      onAttach([f]);
                      onClose();
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
                  >
                    <span className="truncate font-medium">{f.name}</span>
                    <span className="shrink-0 text-[11px] text-[var(--kimi-text-muted)] tabular-nums">
                      {formatFileSize(f.size)}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

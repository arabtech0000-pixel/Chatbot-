import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Folder,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AttachmentItem } from '../types/app';

type LibraryTab = 'suggested' | 'favorites' | 'all';

function getFileExtension(name: string): string {
  const parts = name.split('.');
  if (parts.length < 2) return 'FILE';
  return parts[parts.length - 1].toUpperCase().slice(0, 5);
}

function isImageFile(file: AttachmentItem): boolean {
  return file.mimeType.startsWith('image/') && Boolean(file.dataUrl);
}

export const LibraryPage: React.FC = () => {
  const {
    files,
    uploadFile,
    deleteFile,
    extras,
    toggleFavorite,
    createLibraryFolder,
    deleteLibraryFolder,
    toggleFileTrash,
    libraryViewMode,
    libraryFilter,
    setLibraryFilter,
    librarySelectMode,
    setLibrarySelectMode,
    libraryShowTrash,
    setLibraryShowTrash,
    isLibraryFolderModalOpen,
    setLibraryFolderModalOpen,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<LibraryTab>('suggested');
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewFile, setPreviewFile] = useState<AttachmentItem | null>(null);
  const [folderName, setFolderName] = useState('');

  const trashedSet = useMemo(
    () => new Set(extras.trashedFileIds ?? []),
    [extras.trashedFileIds]
  );

  const favoriteIds = useMemo(
    () => new Set(extras.favorites.map((f) => f.refId ?? f.id)),
    [extras.favorites]
  );

  const folders = extras.libraryFolders ?? [];

  const visibleFiles = useMemo(() => {
    const q = query.trim().toLowerCase();

    const pool = libraryShowTrash
      ? files.filter((f) => trashedSet.has(f.id))
      : files.filter((f) => !trashedSet.has(f.id));

    return pool.filter((file) => {
      if (!libraryShowTrash && tab === 'favorites' && !favoriteIds.has(file.id)) {
        return false;
      }
      if (libraryFilter === 'images' && !isImageFile(file)) {
        return false;
      }
      if (libraryFilter === 'documents' && isImageFile(file)) {
        return false;
      }
      if (q && !file.name.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [files, trashedSet, libraryShowTrash, tab, favoriteIds, libraryFilter, query]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleFavoriteFile = async (file: AttachmentItem) => {
    const added = await toggleFavorite({
      id: `fav_file_${file.id}`,
      kind: 'file',
      title: file.name,
      subtitle: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      refId: file.id,
    });
    showToast(added ? 'Saved to Favorites' : 'Removed from Favorites');
  };

  const handleBatchTrash = async () => {
    for (const id of selectedIds) {
      await toggleFileTrash(id, true);
    }
    setSelectedIds([]);
    setLibrarySelectMode(false);
    showToast('Moved selected items to Trash');
  };

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (selected.length === 0) return;
    for (const file of selected) {
      const isImg = file.type.startsWith('image/');
      const isTextLike =
        file.type.startsWith('text/') ||
        /\.(json|md|csv|txt|ts|tsx|js|jsx|html|css|yml|yaml|xml)$/i.test(file.name);
      const dataUrl = isImg
        ? await new Promise<string | undefined>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : undefined);
            reader.onerror = () => resolve(undefined);
            reader.readAsDataURL(file);
          })
        : undefined;
      const textContent = isTextLike ? await file.text().catch(() => undefined) : undefined;
      await uploadFile({
        id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        size: file.size,
        dataUrl,
        textContent,
        createdAt: new Date().toISOString(),
        source: 'upload',
      });
    }
    showToast('Uploaded to Library');
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    await createLibraryFolder(folderName);
    setFolderName('');
    setLibraryFolderModalOpen(false);
  };

  const renderDocIcon = (file: AttachmentItem) => {
    const ext = getFileExtension(file.name);
    if (['JSON', 'TS', 'TSX', 'JS', 'JSX', 'HTML', 'CSS'].includes(ext)) {
      return <FileCode2 className="w-8 h-8 text-[#268AFF]" aria-hidden="true" />;
    }
    if (['CSV', 'XLS', 'XLSX'].includes(ext)) {
      return <FileSpreadsheet className="w-8 h-8 text-emerald-400" aria-hidden="true" />;
    }
    return <FileText className="w-8 h-8 text-[var(--kimi-text-secondary)]" aria-hidden="true" />;
  };

  return (
    <div className="relative flex flex-col h-full min-h-0 px-4 sm:px-6 lg:px-8 pt-1 pb-safe">
      {/* Row 2: ONLY Suggested / Favorites / All Tabs (matching screenshots — no + or ⋮ here) */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-between gap-3 pb-4 shrink-0">
        {libraryShowTrash ? (
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLibraryShowTrash(false)}
              className="inline-flex items-center gap-1.5 rounded-full kimi-glass-soft px-3.5 py-2 text-sm font-medium text-[var(--kimi-text-primary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Trash</span>
            </button>
          </div>
        ) : (
          <div
            role="tablist"
            aria-label="Library sections"
            className="flex items-center gap-2"
          >
            {(
              [
                { id: 'suggested', label: 'Suggested' },
                { id: 'favorites', label: 'Favorites' },
                { id: 'all', label: 'All' },
              ] as const
            ).map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`rounded-full px-4 py-2 text-sm font-medium cursor-pointer ${
                    active
                      ? 'bg-[var(--kimi-surface-hover)] text-[var(--kimi-text-strong)] border border-[var(--kimi-border-hairline)]'
                      : 'text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] border border-transparent'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2">
          {libraryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setLibraryFilter('all')}
              className="rounded-full bg-[#268AFF]/15 text-[#268AFF] px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <span className="capitalize">{libraryFilter}</span>
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          )}
          {librarySelectMode && selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => void handleBatchTrash()}
              className="rounded-full bg-red-500/20 text-red-400 px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Trash ({selectedIds.length})</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Scrollable Media & Documents Grid (only user uploaded images, documents & folders) */}
      <div className="flex-1 min-h-0 overflow-y-auto w-full max-w-4xl mx-auto pb-24">
        {tab === 'all' && !libraryShowTrash && folders.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {folders.map((folder) => (
              <div
                key={folder.id}
                className="rounded-2xl kimi-glass-soft px-3.5 py-2 flex items-center gap-2.5"
              >
                <Folder className="w-4 h-4 text-[#268AFF]" aria-hidden="true" />
                <span className="text-xs font-medium text-[var(--kimi-text-primary)]">
                  {folder.name}
                </span>
                <button
                  type="button"
                  onClick={() => void deleteLibraryFolder(folder.id)}
                  aria-label={`Delete folder ${folder.name}`}
                  className="text-[var(--kimi-text-muted)] hover:text-red-400 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}

        {visibleFiles.length === 0 ? (
          <div className="h-full min-h-[340px] flex flex-col items-center justify-center text-center px-6">
            <div className="w-14 h-14 rounded-2xl kimi-glass-soft flex items-center justify-center mb-4">
              {libraryShowTrash ? (
                <Trash2 className="w-6 h-6 text-[var(--kimi-text-primary)]" aria-hidden="true" />
              ) : (
                <Bookmark className="w-6 h-6 text-[var(--kimi-text-primary)]" aria-hidden="true" />
              )}
            </div>
            <h2 className="text-lg font-semibold text-[var(--kimi-text-strong)]">
              {libraryShowTrash
                ? 'Trash is empty'
                : tab === 'favorites'
                  ? 'Save your favorites'
                  : query.trim()
                    ? 'No matching files'
                    : 'Upload images or documents'}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--kimi-text-secondary)] max-w-xs">
              {libraryShowTrash
                ? 'Files you move to Trash will appear here.'
                : tab === 'favorites'
                  ? 'Items you add to Favorites will appear here.'
                  : query.trim()
                    ? 'Try a different filename or clear your filter.'
                    : 'Images and documents you upload to Chatbot appear here.'}
            </p>
            {!libraryShowTrash && tab !== 'favorites' && !query.trim() && (
              <label className="mt-5 inline-flex items-center gap-2 rounded-full kimi-glass-soft px-4 py-2 text-xs font-medium text-[#268AFF] hover:bg-[var(--kimi-surface-hover)] cursor-pointer">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Upload files</span>
                <input
                  type="file"
                  multiple
                  accept="image/*,.pdf,.doc,.docx,.txt,.md,.json,.csv,.ts,.tsx,.js,.jsx"
                  className="sr-only"
                  onChange={(e) => void handleQuickUpload(e)}
                />
              </label>
            )}
          </div>
        ) : libraryViewMode === 'grid' ? (
          /* 2-Column Square Visual Card Grid matching Screenshots 5/6/7 */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {visibleFiles.map((file) => {
              const isImg = isImageFile(file);
              const isFav = favoriteIds.has(file.id);
              const isSelected = selectedIds.includes(file.id);
              return (
                <div
                  key={file.id}
                  className={`group relative aspect-square rounded-2xl border overflow-hidden transition-colors ${
                    isSelected
                      ? 'border-[#268AFF] ring-2 ring-[#268AFF]/40'
                      : 'border-[var(--kimi-border-silver)] bg-[#0b0b0d] dark:bg-[#0b0b0d] bg-[var(--kimi-surface-subtle)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => (librarySelectMode ? toggleSelect(file.id) : setPreviewFile(file))}
                    aria-label={file.name}
                    className="w-full h-full flex flex-col items-center justify-center text-center cursor-pointer"
                  >
                    {isImg ? (
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full p-4 flex flex-col items-center justify-center gap-2.5">
                        <div className="w-14 h-14 rounded-2xl kimi-glass-soft flex items-center justify-center">
                          {renderDocIcon(file)}
                        </div>
                        <div className="w-full px-1">
                          <p className="text-xs font-medium text-[var(--kimi-text-primary)] truncate">
                            {file.name}
                          </p>
                          <p className="text-[10px] text-[var(--kimi-text-muted)] uppercase mt-0.5">
                            {getFileExtension(file.name)} · {Math.max(1, Math.round(file.size / 1024))} KB
                          </p>
                        </div>
                      </div>
                    )}
                  </button>

                  {librarySelectMode ? (
                    <button
                      type="button"
                      onClick={() => toggleSelect(file.id)}
                      aria-label={`Select ${file.name}`}
                      className={`absolute top-2.5 right-2.5 w-6 h-6 rounded-full flex items-center justify-center border cursor-pointer ${
                        isSelected
                          ? 'bg-[#268AFF] border-[#268AFF] text-white'
                          : 'bg-black/55 border-white/40 text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    !libraryShowTrash && (
                      <button
                        type="button"
                        onClick={() => void handleFavoriteFile(file)}
                        aria-label={isFav ? `Remove ${file.name} from Favorites` : `Save ${file.name} to Favorites`}
                        className={`absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-opacity cursor-pointer ${
                          isFav
                            ? 'bg-black/65 text-[#268AFF] opacity-100'
                            : 'bg-black/55 text-white/80 opacity-0 group-hover:opacity-100 focus:opacity-100'
                        }`}
                      >
                        <Bookmark className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                      </button>
                    )
                  )}

                  {libraryShowTrash && (
                    <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => void toggleFileTrash(file.id, false)}
                        aria-label={`Restore ${file.name}`}
                        className="flex-1 rounded-full bg-black/75 text-white py-1 text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteFile(file.id)}
                        aria-label={`Delete ${file.name} permanently`}
                        className="w-7 h-7 rounded-full bg-red-600/85 text-white flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* List View when toggled via 'View as list' */
          <div className="space-y-2">
            {visibleFiles.map((file) => {
              const isImg = isImageFile(file);
              const isFav = favoriteIds.has(file.id);
              return (
                <div
                  key={file.id}
                  className="rounded-2xl kimi-glass-soft px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => (librarySelectMode ? toggleSelect(file.id) : setPreviewFile(file))}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    {isImg ? (
                      <img
                        src={file.dataUrl}
                        alt={file.name}
                        className="w-11 h-11 rounded-xl object-cover shrink-0 border border-[var(--kimi-border-hairline)]"
                      />
                    ) : (
                      <span className="w-11 h-11 rounded-xl kimi-glass-subcard flex items-center justify-center shrink-0">
                        {renderDocIcon(file)}
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--kimi-text-strong)] truncate">
                        {file.name}
                      </p>
                      <p className="text-xs text-[var(--kimi-text-muted)]">
                        {getFileExtension(file.name)} · {Math.max(1, Math.round(file.size / 1024))} KB
                      </p>
                    </div>
                  </button>

                  {libraryShowTrash ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void toggleFileTrash(file.id, false)}
                        className="rounded-full kimi-glass-subcard px-3 py-1 text-xs font-medium text-[var(--kimi-text-primary)] cursor-pointer"
                      >
                        Restore
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteFile(file.id)}
                        aria-label={`Delete ${file.name} permanently`}
                        className="w-8 h-8 rounded-full kimi-glass-subcard flex items-center justify-center text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleFavoriteFile(file)}
                      aria-label={isFav ? `Remove ${file.name} from Favorites` : `Save ${file.name} to Favorites`}
                      className={`w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
                        isFav ? 'text-[#268AFF]' : 'text-[var(--kimi-text-muted)]'
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Floating "Search Space" Pill overlaid over grid just like Screenshot */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 sm:px-6 lg:px-8 pb-safe pb-3 z-20">
        <div className="pointer-events-auto w-full max-w-4xl mx-auto">
          <div className="kimi-glass rounded-full px-4 py-3 flex items-center gap-3 backdrop-blur-2xl">
            <Search className="w-5 h-5 text-[var(--kimi-text-secondary)] shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Space"
              aria-label="Search Space"
              className="flex-1 bg-transparent text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none text-center sm:text-left"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="text-[var(--kimi-text-muted)] hover:text-[var(--kimi-text-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* New Folder Modal */}
      {isLibraryFolderModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New folder"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => void handleCreateFolderSubmit(e)}
            className="w-full max-w-sm rounded-3xl kimi-glass-panel p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[var(--kimi-text-strong)]">
                New folder
              </h3>
              <button
                type="button"
                onClick={() => setLibraryFolderModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              required
              autoFocus
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none focus:border-[#268AFF]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLibraryFolderModalOpen(false)}
                className="rounded-full kimi-glass-soft px-4 py-2 text-xs font-medium text-[var(--kimi-text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Uploaded Image / Document Preview Lightbox */}
      {previewFile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewFile.name}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md"
        >
          <div className="w-full max-w-lg rounded-3xl kimi-glass-panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold text-[var(--kimi-text-strong)] truncate">
                {previewFile.name}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewFile(null)}
                aria-label="Close preview"
                className="w-8 h-8 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isImageFile(previewFile) ? (
              <div className="rounded-2xl overflow-hidden border border-[var(--kimi-border-hairline)] max-h-[55vh] flex items-center justify-center bg-black/40">
                <img
                  src={previewFile.dataUrl}
                  alt={previewFile.name}
                  className="max-h-[55vh] w-auto object-contain"
                />
              </div>
            ) : (
              <div className="rounded-2xl kimi-glass-subcard p-4 max-h-[45vh] overflow-y-auto">
                <pre className="text-xs font-mono text-[var(--kimi-text-primary)] whitespace-pre-wrap break-words">
                  {previewFile.textContent || 'Binary document stored in Library.'}
                </pre>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleFavoriteFile(previewFile)}
                className="rounded-full kimi-glass-soft px-4 py-2 text-xs font-medium text-[var(--kimi-text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    favoriteIds.has(previewFile.id) ? 'fill-current text-[#268AFF]' : ''
                  }`}
                />
                <span>{favoriteIds.has(previewFile.id) ? 'Favorited' : 'Favorite'}</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  const isTrashed = trashedSet.has(previewFile.id);
                  await toggleFileTrash(previewFile.id, !isTrashed);
                  setPreviewFile(null);
                  showToast(isTrashed ? 'Restored from Trash' : 'Moved to Trash');
                }}
                className="rounded-full bg-red-500/15 text-red-400 px-4 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{trashedSet.has(previewFile.id) ? 'Restore' : 'Move to Trash'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

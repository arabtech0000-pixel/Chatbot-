import React, { useRef, useState } from 'react';
import { FileCode2, FileText, Image as ImageIcon, Paperclip, Trash2, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatFileSize } from '../utils/chatHelpers';
import type { AttachmentItem } from '../types/app';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';

export const FilesPage: React.FC = () => {
  const { files, uploadFile, deleteFile, showToast } = useApp();
  const [selectedFile, setSelectedFile] = useState<AttachmentItem | null>(files[0] ?? null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    for (const f of picked) {
      const isText =
        f.type.startsWith('text/') ||
        /\.(txt|md|json|csv|ts|tsx|js|jsx|py|html|css)$/i.test(f.name);
      const textContent = isText ? await f.text() : undefined;
      const dataUrl = !isText
        ? await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ''));
            reader.readAsDataURL(f);
          })
        : undefined;

      const saved = await uploadFile({
        id: `file_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: f.name,
        mimeType: f.type || 'application/octet-stream',
        size: f.size,
        textContent,
        dataUrl,
        createdAt: new Date().toISOString(),
        source: 'upload',
      });
      setSelectedFile(saved);
      showToast(`Uploaded ${f.name}`);
    }
    e.target.value = '';
  };

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">Files</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">
              Uploaded documents, images, and reusable workspace assets
            </p>
          </div>
          <div>
            <input
              ref={inputRef}
              type="file"
              multiple
              onChange={(e) => void handleUpload(e)}
              className="hidden"
            />
            <GlassButton variant="primary" size="sm" onClick={() => inputRef.current?.click()}>
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>Upload File</span>
            </GlassButton>
          </div>
        </div>

        {files.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <Paperclip className="w-8 h-8 text-[var(--kimi-text-muted)] mx-auto" />
            <p className="mt-3 text-sm font-medium text-[var(--kimi-text-primary)]">No files uploaded yet</p>
            <p className="mt-1 text-xs text-[var(--kimi-text-secondary)]">
              Upload documents, images, or PDFs to attach them to conversations.
            </p>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2">
              {files.map((f) => {
                const isImg = f.mimeType.startsWith('image/');
                const active = selectedFile?.id === f.id;
                return (
                  <GlassCard
                    key={f.id}
                    className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                      active ? 'border-[#268AFF]/55 bg-[#268AFF]/10' : 'hover:bg-[var(--kimi-surface-hover)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedFile(f)}
                      className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                    >
                      {isImg ? (
                        <ImageIcon className="w-4 h-4 text-[#268AFF] shrink-0" />
                      ) : f.mimeType.includes('json') ? (
                        <FileCode2 className="w-4 h-4 text-[#268AFF] shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 text-[var(--kimi-text-secondary)] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--kimi-text-primary)] truncate">{f.name}</p>
                        <p className="text-xs text-[var(--kimi-text-muted)] tabular-nums">
                          {formatFileSize(f.size)} · {f.mimeType}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void deleteFile(f.id);
                        if (selectedFile?.id === f.id) setSelectedFile(null);
                      }}
                      aria-label={`Delete ${f.name}`}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-red-400 hover:bg-red-500/15 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </GlassCard>
                );
              })}
            </div>

            <GlassCard className="lg:col-span-7 p-5 min-h-[300px]">
              {selectedFile ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-[var(--kimi-border-hairline)] pb-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)]">{selectedFile.name}</h3>
                      <p className="text-xs text-[var(--kimi-text-muted)]">
                        {formatFileSize(selectedFile.size)} · {selectedFile.mimeType}
                      </p>
                    </div>
                  </div>
                  {selectedFile.dataUrl && selectedFile.mimeType.startsWith('image/') ? (
                    <img
                      src={selectedFile.dataUrl}
                      alt={selectedFile.name}
                      className="max-h-[360px] rounded-xl object-contain mx-auto"
                    />
                  ) : selectedFile.textContent ? (
                    <pre className="max-h-[360px] overflow-auto rounded-xl bg-[#0F1115] border border-white/[0.08] p-4 text-xs font-mono text-[#D8D8D8]">
                      {selectedFile.textContent}
                    </pre>
                  ) : (
                    <p className="py-12 text-center text-xs text-[var(--kimi-text-secondary)]">
                      Binary file ready to attach in any chat conversation.
                    </p>
                  )}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-[var(--kimi-text-muted)]">
                  Select a file to inspect its contents.
                </div>
              )}
            </GlassCard>
          </div>
        )}
      </div>
    </div>
  );
};

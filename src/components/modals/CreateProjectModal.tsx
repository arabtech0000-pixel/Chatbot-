import React, { useState } from 'react';
import { FolderPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GlassButton } from '../ui/GlassButton';
import { GlassInput } from '../ui/GlassInput';

export const CreateProjectModal: React.FC = () => {
  const { isCreateProjectOpen, setCreateProjectOpen, createProject, navigate } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructions, setInstructions] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isCreateProjectOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a project name.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await createProject(name, description, instructions);
      setName('');
      setDescription('');
      setInstructions('');
      setCreateProjectOpen(false);
      navigate('project-detail');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create new project"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4 pt-safe-bar pb-safe-bar overflow-y-auto"
    >
      <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl kimi-glass-panel p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[var(--kimi-border-hairline)]">
          <div className="flex items-center gap-2.5">
            <FolderPlus className="w-5 h-5 text-[#268AFF]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--kimi-text-primary)]">New Project</h2>
          </div>
          <button
            type="button"
            onClick={() => setCreateProjectOpen(false)}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleCreate(e)} className="mt-4 space-y-4">
          <GlassInput
            label="Project Name"
            placeholder="e.g., Mobile Design Architecture"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            autoFocus
          />

          <div className="flex flex-col gap-1.5">
            <label htmlFor="project-desc" className="text-xs font-medium text-[var(--kimi-text-secondary)]">
              Project Description
            </label>
            <textarea
              id="project-desc"
              rows={3}
              placeholder="Goals, context, or deliverables for this workspace..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none focus:border-[#268AFF]/70"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="project-instructions" className="text-xs font-medium text-[var(--kimi-text-secondary)]">
              Assistant Instructions (Optional)
            </label>
            <textarea
              id="project-instructions"
              rows={2}
              placeholder="Tone, stack constraints, or domain rules..."
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] placeholder:text-[var(--kimi-text-muted)] focus:outline-none focus:border-[#268AFF]/70"
            />
          </div>

          {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <GlassButton
              variant="ghost"
              size="sm"
              onClick={() => setCreateProjectOpen(false)}
            >
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              variant="primary"
              size="sm"
              disabled={submitting}
            >
              {submitting ? 'Creating...' : 'Create Project'}
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  );
};

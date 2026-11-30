import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  FolderKanban,
  FolderPlus,
  MessageSquare,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useViewportTier } from '../hooks/useViewportTier';
import { MessageComposer } from '../components/ai/MessageComposer';
import { GlassButton } from '../components/ui/GlassButton';
import { GlassCard } from '../components/ui/GlassCard';

export const ProjectsPage: React.FC<{ detailMode?: boolean }> = ({
  detailMode = false,
}) => {
  const {
    projects,
    activeProject,
    chats,
    openProject,
    openChat,
    renameProject,
    deleteProject,
    setCreateProjectOpen,
    navigate,
  } = useApp();
  const { isDesktop } = useViewportTier();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');

  const saveEdit = async (projectId: string) => {
    if (nameDraft.trim()) {
      await renameProject(projectId, nameDraft, descDraft);
    }
    setEditingId(null);
  };

  if (detailMode && activeProject) {
    const projectChats = chats.filter((c) => c.projectId === activeProject.id);
    const isEditingThis = editingId === activeProject.id;

    return (
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
          <div className="max-w-4xl mx-auto space-y-6">
            <button
              type="button"
              onClick={() => navigate('projects')}
              className="inline-flex items-center gap-1.5 text-xs text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-primary)] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Projects</span>
            </button>

            <GlassCard className="p-5 sm:p-6">
              {isEditingThis ? (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    aria-label="Project name"
                    className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[#268AFF]/50 px-3 py-2 text-base font-semibold text-[var(--kimi-text-primary)] focus:outline-none"
                  />
                  <textarea
                    value={descDraft}
                    onChange={(e) => setDescDraft(e.target.value)}
                    rows={2}
                    aria-label="Project description"
                    className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3 py-2 text-sm text-[var(--kimi-text-primary)] focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <GlassButton variant="ghost" size="sm" onClick={() => setEditingId(null)}>
                      Cancel
                    </GlassButton>
                    <GlassButton
                      variant="primary"
                      size="sm"
                      onClick={() => void saveEdit(activeProject.id)}
                    >
                      Save Changes
                    </GlassButton>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <FolderKanban className="w-5 h-5 text-[#268AFF] shrink-0" />
                      <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)] truncate">
                        {activeProject.name}
                      </h2>
                    </div>
                    <p className="mt-2 text-sm text-[var(--kimi-text-secondary)]">
                      {activeProject.description || 'No description provided.'}
                    </p>
                    {activeProject.instructions && (
                      <p className="mt-3 text-xs text-[var(--kimi-text-muted)]">
                        Instructions: {activeProject.instructions}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <GlassButton
                      variant="glass"
                      size="sm"
                      onClick={() => {
                        setEditingId(activeProject.id);
                        setNameDraft(activeProject.name);
                        setDescDraft(activeProject.description);
                      }}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Rename</span>
                    </GlassButton>
                    <GlassButton
                      variant="danger"
                      size="sm"
                      onClick={() => void deleteProject(activeProject.id)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </GlassButton>
                  </div>
                </div>
              )}
            </GlassCard>

            <section className="space-y-3">
              <h3 className="text-xs font-medium text-[var(--kimi-text-muted)]">
                Project Conversations ({projectChats.length})
              </h3>
              {projectChats.length === 0 ? (
                <GlassCard className="p-8 text-center">
                  <p className="text-sm text-[var(--kimi-text-secondary)]">
                    No conversations in this project yet. Start one using the composer below.
                  </p>
                </GlassCard>
              ) : (
                <div className="space-y-2">
                  {projectChats.map((c) => (
                    <GlassCard
                      key={c.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[var(--kimi-surface-hover)] transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => openChat(c.id)}
                        className="flex-1 min-w-0 text-left flex items-center gap-3 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4 text-[#268AFF] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-[var(--kimi-text-primary)] truncate">{c.title}</p>
                          <p className="text-xs text-[var(--kimi-text-secondary)] tabular-nums">
                            {c.messages.length} messages
                          </p>
                        </div>
                      </button>
                    </GlassCard>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        <div className="px-4 sm:px-6 pt-2 pb-safe-bar sm:pb-5 shrink-0 bg-gradient-to-t from-[var(--kimi-bg-main)] via-[var(--kimi-bg-main)]/85 to-transparent">
          <MessageComposer
            projectId={activeProject.id}
            chatId={null}
            desktopWide={isDesktop}
            placeholder={`Ask inside ${activeProject.name}...`}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[var(--kimi-text-primary)]">Projects</h2>
            <p className="text-xs text-[var(--kimi-text-secondary)] mt-0.5">
              Dedicated workspaces with scoped instructions and chat threads
            </p>
          </div>
          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => setCreateProjectOpen(true)}
          >
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
            <span>New Project</span>
          </GlassButton>
        </div>

        {projects.length === 0 ? (
          <GlassCard className="p-10 text-center">
            <FolderKanban className="w-8 h-8 text-[var(--kimi-text-muted)] mx-auto" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-[var(--kimi-text-primary)]">No projects created yet</p>
            <p className="mt-1 text-xs text-[var(--kimi-text-secondary)]">
              Create a project to group related AI conversations and custom instructions.
            </p>
            <div className="mt-4">
              <GlassButton
                variant="glass"
                size="sm"
                onClick={() => setCreateProjectOpen(true)}
              >
                Create First Project
              </GlassButton>
            </div>
          </GlassCard>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((proj) => {
              const count = chats.filter((c) => c.projectId === proj.id).length;
              const isEditing = editingId === proj.id;

              return (
                <GlassCard
                  key={proj.id}
                  className="p-5 flex flex-col justify-between gap-4 hover:bg-[var(--kimi-surface-hover)] transition-colors"
                >
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={nameDraft}
                        onChange={(e) => setNameDraft(e.target.value)}
                        aria-label="Edit project name"
                        className="w-full rounded-lg bg-[var(--kimi-surface-subtle)] border border-[#268AFF]/50 px-2.5 py-1.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none"
                      />
                      <textarea
                        value={descDraft}
                        onChange={(e) => setDescDraft(e.target.value)}
                        rows={2}
                        aria-label="Edit project description"
                        className="w-full rounded-lg bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-2.5 py-1.5 text-xs text-[var(--kimi-text-primary)] focus:outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void saveEdit(proj.id)}
                          aria-label="Save project"
                          className="p-1.5 rounded-lg text-emerald-500 dark:text-emerald-400 hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel edit"
                          className="p-1.5 rounded-lg text-[var(--kimi-text-secondary)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openProject(proj.id)}
                        className="text-left space-y-2 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <FolderKanban className="w-4 h-4 text-[#268AFF] shrink-0" />
                          <h3 className="text-sm font-semibold text-[var(--kimi-text-primary)] truncate">
                            {proj.name}
                          </h3>
                        </div>
                        <p className="text-xs text-[var(--kimi-text-secondary)] line-clamp-2 leading-relaxed">
                          {proj.description || 'No description'}
                        </p>
                      </button>

                      <div className="flex items-center justify-between pt-2 border-t border-[var(--kimi-border-hairline)]">
                        <span className="text-xs text-[var(--kimi-text-muted)] tabular-nums">
                          {count} {count === 1 ? 'chat' : 'chats'}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(proj.id);
                              setNameDraft(proj.name);
                              setDescDraft(proj.description);
                            }}
                            aria-label={`Rename ${proj.name}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] hover:bg-[var(--kimi-surface-hover)] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteProject(proj.id)}
                            aria-label={`Delete ${proj.name}`}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-red-400 hover:bg-red-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clapperboard,
  Clock,
  Dumbbell,
  Home,
  Languages,
  Newspaper,
  Pause,
  Play,
  Plus,
  Shirt,
  Table2,
  Trash2,
  X,
} from 'lucide-react';
import { GlassSelect } from '../components/ui/GlassSelect';
import { useApp } from '../context/AppContext';
import type { ScheduledTaskItem } from '../types/app';

interface TaskTemplate {
  id: string;
  title: string;
  prompt: string;
  cadence: ScheduledTaskItem['cadence'];
  time: string;
  icon: React.ReactNode;
}

const SCHEDULE_TEMPLATES: TaskTemplate[] = [
  {
    id: 'watch',
    title: 'Suggest what to watch',
    prompt: 'Suggest 3 thoughtful movies or shows to watch tonight based on current acclaim.',
    cadence: 'Weekly',
    time: '19:30',
    icon: <Clapperboard className="w-5 h-5 text-[var(--kimi-text-secondary)]" aria-hidden="true" />,
  },
  {
    id: 'language',
    title: 'Help me learn a language',
    prompt: 'Give me a 5-minute daily vocabulary and conversation drill.',
    cadence: 'Daily',
    time: '08:30',
    icon: <Languages className="w-5 h-5 text-amber-400" aria-hidden="true" />,
  },
  {
    id: 'tidy',
    title: 'Help me tidy my home',
    prompt: 'Create a 15-minute focused decluttering checklist for one room today.',
    cadence: 'Weekdays',
    time: '18:00',
    icon: <Home className="w-5 h-5 text-orange-400" aria-hidden="true" />,
  },
  {
    id: 'workouts',
    title: 'Plan workouts that fit my goals',
    prompt: 'Prepare today’s balanced 35-minute strength and mobility workout plan.',
    cadence: 'Weekdays',
    time: '07:00',
    icon: <Dumbbell className="w-5 h-5 text-cyan-400" aria-hidden="true" />,
  },
  {
    id: 'outfit',
    title: 'Outfit ideas based on my closet',
    prompt: 'Suggest a clean, weather-aware outfit combination from versatile wardrobe staples.',
    cadence: 'Daily',
    time: '07:30',
    icon: <Shirt className="w-5 h-5 text-[var(--kimi-text-primary)]" aria-hidden="true" />,
  },
  {
    id: 'book',
    title: 'Find my next favorite book',
    prompt: 'Recommend a standout non-fiction or fiction book with why it resonates.',
    cadence: 'Monthly',
    time: '10:00',
    icon: <BookOpen className="w-5 h-5 text-[#268AFF]" aria-hidden="true" />,
  },
  {
    id: 'budget',
    title: 'Set up my monthly budget',
    prompt: 'Review monthly savings goals, recurring bills, and discretionary budget targets.',
    cadence: 'Monthly',
    time: '09:00',
    icon: <Table2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />,
  },
  {
    id: 'news',
    title: 'Update me on the news',
    prompt: 'Summarize key technology, design, and world engineering headlines concisely.',
    cadence: 'Daily',
    time: '08:00',
    icon: <Newspaper className="w-5 h-5 text-slate-300" aria-hidden="true" />,
  },
  {
    id: 'weekend',
    title: 'Find something fun for my weekend',
    prompt: 'Suggest creative, relaxing, and outdoorsy ideas for this weekend.',
    cadence: 'Weekly',
    time: '17:00',
    icon: <CalendarDays className="w-5 h-5 text-rose-400" aria-hidden="true" />,
  },
];

export const SchedulePage: React.FC = () => {
  const { extras, upsertScheduledTask, deleteScheduledTask, sendMessage, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [prompt, setPrompt] = useState('');
  const [cadence, setCadence] = useState<ScheduledTaskItem['cadence']>('Daily');
  const [time, setTime] = useState('09:00');

  const openFromTemplate = (tpl?: TaskTemplate) => {
    setTitle(tpl?.title ?? '');
    setPrompt(tpl?.prompt ?? '');
    setCadence(tpl?.cadence ?? 'Daily');
    setTime(tpl?.time ?? '09:00');
    setModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) return;
    await upsertScheduledTask({
      id: `task_${Date.now()}`,
      title: title.trim(),
      prompt: prompt.trim(),
      cadence,
      time,
      enabled: true,
      createdAt: new Date().toISOString(),
    });
    setModalOpen(false);
    showToast('Scheduled task saved');
  };

  const handleRunTask = async (task: ScheduledTaskItem) => {
    await upsertScheduledTask({ ...task, lastRunAt: new Date().toISOString() });
    await sendMessage(task.prompt);
  };

  return (
    <div className="relative flex flex-col h-full min-h-0 px-4 sm:px-6 lg:px-8 pt-2 pb-safe">
      <div className="flex-1 min-h-0 overflow-y-auto w-full max-w-2xl mx-auto pb-24 space-y-4">
        {/* Subtle faded caption matching Screenshot 3 */}
        <p className="text-center text-sm sm:text-base font-medium text-[var(--kimi-text-muted)] pt-1">
          Give ongoing tasks to Chatbot
        </p>

        {/* Saved Scheduled Tasks */}
        {extras.scheduledTasks.length > 0 && (
          <section aria-label="Active scheduled tasks" className="space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--kimi-text-muted)] px-1">
              Your Tasks ({extras.scheduledTasks.length})
            </h2>
            {extras.scheduledTasks.map((task) => (
              <div
                key={task.id}
                className="rounded-2xl kimi-glass-soft px-4 py-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        task.enabled ? 'text-[#268AFF]' : 'text-[var(--kimi-text-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                    <p className="text-sm font-medium text-[var(--kimi-text-strong)] truncate">
                      {task.title}
                    </p>
                  </div>
                  <p className="text-xs text-[var(--kimi-text-secondary)] mt-1 flex items-center gap-2">
                    <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span>
                      {task.cadence} · {task.time}
                      {task.enabled ? '' : ' · Paused'}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleRunTask(task)}
                    aria-label={`Run ${task.title} now`}
                    className="rounded-full bg-[#268AFF]/15 text-[#268AFF] px-3 py-1.5 text-xs font-medium hover:bg-[#268AFF]/25 cursor-pointer"
                  >
                    Run
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void upsertScheduledTask({ ...task, enabled: !task.enabled })
                    }
                    aria-label={task.enabled ? `Pause ${task.title}` : `Resume ${task.title}`}
                    className="w-8 h-8 rounded-full kimi-glass-subcard flex items-center justify-center text-[var(--kimi-text-secondary)] hover:text-[var(--kimi-text-strong)] cursor-pointer"
                  >
                    {task.enabled ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteScheduledTask(task.id)}
                    aria-label={`Delete ${task.title}`}
                    className="w-8 h-8 rounded-full kimi-glass-subcard flex items-center justify-center text-[var(--kimi-text-muted)] hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Template Stack matching Screenshot 3 */}
        <section aria-label="Suggested scheduled tasks" className="space-y-3">
          {SCHEDULE_TEMPLATES.map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => openFromTemplate(tpl)}
              className="w-full rounded-2xl kimi-glass-soft px-4 py-4 flex items-center gap-3.5 text-left hover:bg-[var(--kimi-surface-hover)] transition-colors cursor-pointer"
            >
              <span className="w-7 h-7 flex items-center justify-center shrink-0">
                {tpl.icon}
              </span>
              <span className="text-[15px] font-medium text-[var(--kimi-text-primary)]">
                {tpl.title}
              </span>
            </button>
          ))}
        </section>
      </div>

      {/* Floating Blue "New task" Pill Button matching Screenshot 3 */}
      <div className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] right-5 sm:bottom-8 sm:right-8 z-30">
        <button
          type="button"
          onClick={() => openFromTemplate()}
          className="inline-flex items-center gap-2 rounded-full bg-[#268AFF] hover:bg-[#3A96FF] text-white px-5 py-3 text-sm font-semibold shadow-[0_10px_28px_rgba(38,138,255,0.45)] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>New task</span>
        </button>
      </div>

      {/* Create Scheduled Task Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Create scheduled task"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
        >
          <form
            onSubmit={(e) => void handleSaveTask(e)}
            className="w-full max-w-md rounded-3xl kimi-glass-panel p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-[var(--kimi-text-strong)]">
                New Scheduled Task
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full kimi-glass-soft flex items-center justify-center text-[var(--kimi-text-secondary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="schedule-title"
                  className="block text-xs font-medium text-[var(--kimi-text-secondary)] mb-1"
                >
                  Task name
                </label>
                <input
                  id="schedule-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Morning design & news digest"
                  className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none focus:border-[#268AFF]"
                />
              </div>

              <div>
                <label
                  htmlFor="schedule-prompt"
                  className="block text-xs font-medium text-[var(--kimi-text-secondary)] mb-1"
                >
                  Prompt for Chatbot
                </label>
                <textarea
                  id="schedule-prompt"
                  rows={3}
                  required
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="What should Chatbot prepare when this task runs?"
                  className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none focus:border-[#268AFF] resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <GlassSelect
                  id="schedule-cadence"
                  label="Repeat"
                  value={cadence}
                  onChange={setCadence}
                  options={[
                    { value: 'Daily', label: 'Daily' },
                    { value: 'Weekdays', label: 'Weekdays' },
                    { value: 'Weekly', label: 'Weekly' },
                    { value: 'Monthly', label: 'Monthly' },
                  ]}
                />

                <div>
                  <label
                    htmlFor="schedule-time"
                    className="block text-xs font-medium text-[var(--kimi-text-secondary)] mb-1.5"
                  >
                    Time
                  </label>
                  <input
                    id="schedule-time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl bg-[var(--kimi-surface-subtle)] border border-[var(--kimi-border-silver)] px-3.5 py-2.5 text-sm text-[var(--kimi-text-primary)] focus:outline-none focus:border-[#268AFF]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full kimi-glass-soft px-4 py-2 text-xs font-medium text-[var(--kimi-text-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#268AFF] px-4 py-2 text-xs font-medium text-white hover:bg-[#3A96FF] cursor-pointer"
              >
                Save Task
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { BookOpen, Edit2, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { JournalEntry, JournalType } from '../types';
import { getTodayString } from '../utils/progression';
import { Modal } from '../components/ui/Modal';

const TYPES: ('All' | JournalType)[] = ['All', 'Daily', 'Habit', 'Weekly'];
const MOOD_LABELS: Record<number, string> = {
  1: 'Drained',
  2: 'Low',
  3: 'Steady',
  4: 'Focused',
  5: 'Peak Flow',
};

export const JournalPage: React.FC = () => {
  const { journals, habits, goals, saveJournal, deleteJournal } = useApp();

  const [typeFilter, setTypeFilter] = useState<'All' | JournalType>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);

  const [type, setType] = useState<JournalType>('Daily');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<1 | 2 | 3 | 4 | 5>(4);
  const [linkedHabitId, setLinkedHabitId] = useState('');
  const [linkedGoalId, setLinkedGoalId] = useState('');
  const [winsText, setWinsText] = useState('');
  const [lessonsText, setLessonsText] = useState('');
  const [date, setDate] = useState(getTodayString());

  const openCreate = () => {
    setEditingEntry(null);
    setType('Daily');
    setTitle('');
    setContent('');
    setMood(4);
    setLinkedHabitId('');
    setLinkedGoalId('');
    setWinsText('');
    setLessonsText('');
    setDate(getTodayString());
    setModalOpen(true);
  };

  const openEdit = (entry: JournalEntry) => {
    setEditingEntry(entry);
    setType(entry.type);
    setTitle(entry.title);
    setContent(entry.content);
    setMood(entry.mood);
    setLinkedHabitId(entry.linkedHabitId ?? '');
    setLinkedGoalId(entry.linkedGoalId ?? '');
    setWinsText(entry.wins.join('\n'));
    setLessonsText(entry.lessons.join('\n'));
    setDate(entry.date);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const entry: JournalEntry = {
      id: editingEntry?.id ?? `j-${Date.now()}`,
      type,
      title: title.trim(),
      content: content.trim(),
      mood,
      linkedHabitId: type === 'Habit' ? linkedHabitId || undefined : undefined,
      linkedGoalId: linkedGoalId || undefined,
      wins: winsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      lessons: lessonsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      date,
      createdAt: editingEntry?.createdAt ?? new Date().toISOString(),
      xpAwarded: editingEntry?.xpAwarded ?? false,
    };
    await saveJournal(entry);
    setModalOpen(false);
  };

  const filtered = journals
    .filter((j) => typeFilter === 'All' || j.type === typeFilter)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
            Reflection Journal
          </h1>
          <p className="text-sm text-titanium-400 mt-0.5">
            Daily reflections, habit friction logs, and weekly reviews (+20 XP per entry).
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary text-xs">
          <Plus className="w-4 h-4" />
          New Entry
        </button>
      </div>

      {/* Type Tabs */}
      <div className="flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300 ease-smooth ${
              typeFilter === t
                ? 'bg-systemCyan/15 text-systemCyan-light border-systemCyan/40'
                : 'bg-titanium-900 text-titanium-400 border-slateBorder hover:text-titanium-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Entries */}
      {filtered.length === 0 ? (
        <div className="titanium-panel p-12 text-center">
          <BookOpen className="w-8 h-8 text-titanium-600 mx-auto mb-3" />
          <p className="text-sm text-titanium-400">
            No journal entries yet. Record your wins and lessons learned.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((entry) => {
            const habit = entry.linkedHabitId
              ? habits.find((h) => h.id === entry.linkedHabitId)
              : null;
            const goal = entry.linkedGoalId
              ? goals.find((g) => g.id === entry.linkedGoalId)
              : null;

            return (
              <article key={entry.id} className="titanium-panel p-5 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-systemCyan/15 text-systemCyan-light border border-systemCyan/30">
                        {entry.type}
                      </span>
                      <span className="text-[11px] font-mono text-titanium-400">
                        {entry.date}
                      </span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-titanium-800 text-titanium-300 border border-slateBorder">
                        State: {MOOD_LABELS[entry.mood]} ({entry.mood}/5)
                      </span>
                      {habit && (
                        <span className="text-[11px] font-mono text-amber-400">
                          Habit: {habit.title}
                        </span>
                      )}
                      {goal && (
                        <span className="text-[11px] font-mono text-violet-400">
                          Goal: {goal.title}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-titanium-50">
                      {entry.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openEdit(entry)}
                      className="p-1.5 rounded-lg text-titanium-400 hover:text-titanium-100 hover:bg-titanium-800"
                      title="Edit Entry"
                      aria-label="Edit Entry"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteJournal(entry.id)}
                      className="p-1.5 rounded-lg text-titanium-400 hover:text-rose-400 hover:bg-titanium-800"
                      title="Delete Entry"
                      aria-label="Delete Entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-titanium-300 leading-relaxed whitespace-pre-line">
                  {entry.content}
                </p>

                {(entry.wins.length > 0 || entry.lessons.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slateBorder/70">
                    {entry.wins.length > 0 && (
                      <div className="p-3 rounded-lg bg-emerald-950/15 border border-emerald-500/20">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 mb-1.5 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> Key Wins
                        </p>
                        <ul className="space-y-1 text-xs text-titanium-300 list-disc list-inside">
                          {entry.wins.map((w, idx) => (
                            <li key={idx}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {entry.lessons.length > 0 && (
                      <div className="p-3 rounded-lg bg-sky-950/15 border border-sky-500/20">
                        <p className="text-[11px] font-mono uppercase tracking-wider text-sky-400 mb-1.5">
                          Lessons & Adjustments
                        </p>
                        <ul className="space-y-1 text-xs text-titanium-300 list-disc list-inside">
                          {entry.lessons.map((l, idx) => (
                            <li key={idx}>{l}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEntry ? 'Edit Journal Entry' : 'New Journal Entry'}
        subtitle="Capture honest reflections, wins, and system adjustments."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Entry Type
              </label>
              <select
                className="input-titanium"
                value={type}
                onChange={(e) => setType(e.target.value as JournalType)}
              >
                <option value="Daily">Daily Reflection</option>
                <option value="Habit">Habit Journal</option>
                <option value="Weekly">Weekly Review</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Date
              </label>
              <input
                type="date"
                className="input-titanium"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Focus / Energy State
              </label>
              <select
                className="input-titanium"
                value={mood}
                onChange={(e) =>
                  setMood(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)
                }
              >
                {[1, 2, 3, 4, 5].map((m) => (
                  <option key={m} value={m}>
                    {m}/5 · {MOOD_LABELS[m]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {type === 'Habit' && (
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Linked Habit
              </label>
              <select
                className="input-titanium"
                value={linkedHabitId}
                onChange={(e) => setLinkedHabitId(e.target.value)}
              >
                <option value="">Select habit...</option>
                {habits.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Linked Goal (Optional)
            </label>
            <select
              className="input-titanium"
              value={linkedGoalId}
              onChange={(e) => setLinkedGoalId(e.target.value)}
            >
              <option value="">None</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Headline
            </label>
            <input
              className="input-titanium"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Clear execution on deep work"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Reflection
            </label>
            <textarea
              className="input-titanium min-h-[100px]"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Wins (one per line)
              </label>
              <textarea
                className="input-titanium min-h-[75px]"
                value={winsText}
                onChange={(e) => setWinsText(e.target.value)}
                placeholder="Shipped core feature..."
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Lessons / Adjustments (one per line)
              </label>
              <textarea
                className="input-titanium min-h-[75px]"
                value={lessonsText}
                onChange={(e) => setLessonsText(e.target.value)}
                placeholder="Start deep work 30m earlier..."
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingEntry ? 'Save Entry' : 'Publish Entry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

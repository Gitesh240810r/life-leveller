import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  CornerDownRight,
  Edit2,
  Plus,
  Repeat,
  Swords,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Quest, QuestDifficulty, QuestHorizon, RecurrenceRule } from '../types';
import {
  DIFFICULTY_META,
  formatDaysRemaining,
  getTodayString,
  isQuestCompletedToday,
} from '../utils/progression';
import { Modal } from '../components/ui/Modal';

const HORIZONS: ('All' | QuestHorizon)[] = [
  'All',
  'Quarterly',
  'Monthly',
  'Weekly',
  'Daily',
  'Side',
];

const DIFFICULTIES: QuestDifficulty[] = ['E', 'D', 'C', 'B', 'A', 'S'];

export const QuestBoardPage: React.FC = () => {
  const {
    quests,
    milestones,
    goals,
    saveQuest,
    toggleQuestComplete,
    deleteQuest,
  } = useApp();

  const [horizonTab, setHorizonTab] = useState<'All' | QuestHorizon>('All');
  const [showCompleted, setShowCompleted] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingQuest, setEditingQuest] = useState<Quest | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [horizon, setHorizon] = useState<QuestHorizon>('Weekly');
  const [difficulty, setDifficulty] = useState<QuestDifficulty>('D');
  const [xpReward, setXpReward] = useState(50);
  const [deadline, setDeadline] = useState(getTodayString());
  const [milestoneId, setMilestoneId] = useState<string>('');
  const [parentQuestId, setParentQuestId] = useState<string>('');
  const [isRecurring, setIsRecurring] = useState(false);

  const openCreate = (defaultHorizon?: QuestHorizon) => {
    setEditingQuest(null);
    const h = defaultHorizon ?? (horizonTab === 'All' ? 'Weekly' : horizonTab);
    setTitle('');
    setDescription('');
    setHorizon(h);
    setDifficulty('D');
    setXpReward(DIFFICULTY_META['D'].xp);
    setDeadline(getTodayString());
    setMilestoneId(milestones[0]?.id ?? '');
    setParentQuestId('');
    setIsRecurring(h === 'Daily');
    setModalOpen(true);
  };

  const openEdit = (q: Quest) => {
    setEditingQuest(q);
    setTitle(q.title);
    setDescription(q.description);
    setHorizon(q.horizon);
    setDifficulty(q.difficulty);
    setXpReward(q.xpReward);
    setDeadline(q.deadline);
    setMilestoneId(q.milestoneId ?? '');
    setParentQuestId(q.parentQuestId ?? '');
    setIsRecurring(q.isRecurring);
    setModalOpen(true);
  };

  const handleDifficultyChange = (diff: QuestDifficulty) => {
    setDifficulty(diff);
    if (!editingQuest) {
      setXpReward(DIFFICULTY_META[diff].xp);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const recurrenceRule: RecurrenceRule =
      horizon === 'Daily' && isRecurring ? 'daily' : 'none';

    const q: Quest = {
      id: editingQuest?.id ?? `q-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      horizon,
      difficulty,
      xpReward: Number(xpReward) || DIFFICULTY_META[difficulty].xp,
      deadline,
      milestoneId: horizon === 'Side' ? undefined : milestoneId || undefined,
      parentQuestId: parentQuestId || undefined,
      isRecurring: horizon === 'Daily' ? isRecurring : false,
      recurrenceRule,
      status: editingQuest?.status ?? 'Active',
      completedAt: editingQuest?.completedAt,
      lastCompletedDate: editingQuest?.lastCompletedDate,
      xpAwarded: editingQuest?.xpAwarded ?? false,
      tags: editingQuest?.tags ?? [],
      createdAt: editingQuest?.createdAt ?? new Date().toISOString(),
    };
    await saveQuest(q);
    setModalOpen(false);
  };

  const filtered = quests.filter((q) => {
    if (horizonTab !== 'All' && q.horizon !== horizonTab) return false;
    const done = isQuestCompletedToday(q);
    if (!showCompleted && done) return false;
    return true;
  });

  // Group top-level vs nested child quests
  const topLevel = filtered.filter(
    (q) => !q.parentQuestId || !filtered.some((p) => p.id === q.parentQuestId)
  );

  const getChildQuests = (parentId: string) =>
    filtered.filter((q) => q.parentQuestId === parentId);

  const getMilestoneLabel = (msId?: string) => {
    if (!msId) return null;
    const ms = milestones.find((m) => m.id === msId);
    if (!ms) return null;
    const g = goals.find((gl) => gl.id === ms.goalId);
    return g ? `${g.title} · ${ms.title}` : ms.title;
  };

  const renderQuestCard = (q: Quest, isChild = false) => {
    const done = isQuestCompletedToday(q);
    const diff = DIFFICULTY_META[q.difficulty];
    const msLabel = getMilestoneLabel(q.milestoneId);
    const children = getChildQuests(q.id);

    return (
      <div key={q.id} className={isChild ? 'ml-6 sm:ml-9 mt-2' : ''}>
        <div
          className={`p-4 rounded-xl border transition-all duration-300 ease-smooth flex items-start justify-between gap-3 ${
            done
              ? 'bg-titanium-950/60 border-slateBorder/50 opacity-75'
              : 'bg-titanium-900/90 border-slateBorder hover:border-slateBorderHover'
          }`}
        >
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {isChild && (
              <CornerDownRight className="w-4 h-4 text-titanium-500 shrink-0 mt-1" />
            )}
            <button
              onClick={() => toggleQuestComplete(q.id)}
              className="mt-0.5 shrink-0"
              aria-label={`Toggle ${q.title}`}
            >
              {done ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Circle className="w-5 h-5 text-titanium-500 hover:text-systemCyan-light transition-all duration-300 ease-smooth" />
              )}
            </button>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`text-[11px] font-mono px-1.5 py-0.5 rounded border ${diff.badgeClass}`}
                >
                  {q.difficulty}-Rank
                </span>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-titanium-800 text-titanium-300 border border-slateBorder">
                  {q.horizon}
                </span>
                {q.isRecurring && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-systemCyan-light">
                    <Repeat className="w-3 h-3" /> Recurring
                  </span>
                )}
                <span className="text-[11px] font-mono text-titanium-500">
                  {formatDaysRemaining(q.deadline)}
                </span>
              </div>

              <p
                className={`text-sm font-semibold ${
                  done
                    ? 'line-through text-titanium-400'
                    : 'text-titanium-100'
                }`}
              >
                {q.title}
              </p>

              {q.description && (
                <p className="text-xs text-titanium-400 mt-0.5">
                  {q.description}
                </p>
              )}

              {msLabel && (
                <p className="text-[11px] text-titanium-500 mt-1.5 font-mono truncate">
                  Linked: {msLabel}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-mono font-semibold text-systemCyan-light bg-systemCyan/10 border border-systemCyan/25 px-2 py-0.5 rounded">
              +{q.xpReward} XP
            </span>
            <span
              className="text-xs font-mono font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded"
              title="Daily Gold earned when completed today"
            >
              +{diff.gold} Gold
            </span>
            <button
              onClick={() => openEdit(q)}
              className="p-1.5 rounded-lg text-titanium-400 hover:text-titanium-100 hover:bg-titanium-800"
              title="Edit Quest"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => deleteQuest(q.id)}
              className="p-1.5 rounded-lg text-titanium-400 hover:text-rose-400 hover:bg-titanium-800"
              title="Delete Quest"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {children.length > 0 && (
          <div className="space-y-2">
            {children.map((child) => renderQuestCard(child, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
            Quest Board
          </h1>
          <p className="text-sm text-titanium-400 mt-0.5">
            Execute Quarterly, Monthly, Weekly, Daily, and optional Side Quests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-titanium-400 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="rounded border-slateBorder bg-titanium-950 text-systemCyan focus:ring-0"
            />
            Show Completed
          </label>
          <button onClick={() => openCreate()} className="btn-primary text-xs">
            <Plus className="w-4 h-4" />
            New Quest
          </button>
        </div>
      </div>

      {/* Horizon Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slateBorder pb-3">
        {HORIZONS.map((tab) => {
          const count =
            tab === 'All'
              ? quests.length
              : quests.filter((q) => q.horizon === tab).length;
          return (
            <button
              key={tab}
              onClick={() => setHorizonTab(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300 ease-smooth ${
                horizonTab === tab
                  ? 'bg-systemCyan/15 text-systemCyan-light border-systemCyan/40 shadow-glow-cyan'
                  : 'bg-titanium-900 text-titanium-400 border-slateBorder hover:text-titanium-200'
              }`}
            >
              {tab} <span className="font-mono opacity-70 ml-1">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Quests List */}
      <div className="space-y-3">
        {topLevel.length === 0 ? (
          <div className="titanium-panel p-12 text-center">
            <Swords className="w-8 h-8 text-titanium-600 mx-auto mb-3" />
            <p className="text-sm text-titanium-400">
              No quests in this horizon. Create one to start earning XP.
            </p>
          </div>
        ) : (
          topLevel.map((q) => renderQuestCard(q))
        )}
      </div>

      {/* Create / Edit Quest Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingQuest ? 'Edit Quest' : 'Create Quest'}
        subtitle="Configure difficulty, horizon, linked milestone, and XP reward."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Quest Title
            </label>
            <input
              className="input-titanium"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Implement IndexedDB Persistence"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Description
            </label>
            <textarea
              className="input-titanium min-h-[70px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Horizon
              </label>
              <select
                className="input-titanium"
                value={horizon}
                onChange={(e) => {
                  const h = e.target.value as QuestHorizon;
                  setHorizon(h);
                  if (h === 'Daily') setIsRecurring(true);
                }}
              >
                <option value="Quarterly">Quarterly</option>
                <option value="Monthly">Monthly</option>
                <option value="Weekly">Weekly</option>
                <option value="Daily">Daily</option>
                <option value="Side">Side Quest (Optional)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Difficulty Rank
              </label>
              <select
                className="input-titanium"
                value={difficulty}
                onChange={(e) =>
                  handleDifficultyChange(e.target.value as QuestDifficulty)
                }
              >
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {DIFFICULTY_META[d].label} ({DIFFICULTY_META[d].xp} XP ·{' '}
                    {DIFFICULTY_META[d].gold} Gold)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                XP Reward
              </label>
              <input
                type="number"
                min={10}
                max={2000}
                step={5}
                className="input-titanium font-mono"
                value={xpReward}
                onChange={(e) => setXpReward(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                className="input-titanium"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
          </div>

          {horizon !== 'Side' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                  Linked Milestone
                </label>
                <select
                  className="input-titanium"
                  value={milestoneId}
                  onChange={(e) => setMilestoneId(e.target.value)}
                >
                  <option value="">None (Unlinked)</option>
                  {milestones.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                  Parent Quest (Nested)
                </label>
                <select
                  className="input-titanium"
                  value={parentQuestId}
                  onChange={(e) => setParentQuestId(e.target.value)}
                >
                  <option value="">None (Top-Level)</option>
                  {quests
                    .filter(
                      (q) => q.id !== editingQuest?.id && q.horizon !== 'Side'
                    )
                    .map((q) => (
                      <option key={q.id} value={q.id}>
                        [{q.horizon}] {q.title}
                      </option>
                    ))}
                </select>
              </div>
            </div>
          )}

          {horizon === 'Daily' && (
            <label className="flex items-center gap-2 text-xs text-titanium-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="rounded border-slateBorder bg-titanium-950 text-systemCyan"
              />
              Recurring daily (resets automatically every day)
            </label>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingQuest ? 'Save Quest' : 'Create Quest'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

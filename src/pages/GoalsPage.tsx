import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Edit2,
  Flag,
  Plus,
  Target,
  Trash2,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  Goal,
  GoalCategory,
  GoalStatus,
  Milestone,
  PriorityLevel,
} from '../types';
import {
  calculateGoalProgress,
  calculateMilestoneProgress,
  formatDaysRemaining,
  getPastDateString,
} from '../utils/progression';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';

const CATEGORIES: GoalCategory[] = [
  'Craft',
  'Career',
  'Health',
  'Intellect',
  'Wealth',
  'Mindset',
];
const PRIORITIES: PriorityLevel[] = ['Critical', 'High', 'Medium', 'Low'];
const STATUSES: GoalStatus[] = ['Active', 'Paused', 'Completed', 'Archived'];

export const GoalsPage: React.FC = () => {
  const {
    mainStories,
    goals,
    milestones,
    quests,
    saveGoal,
    deleteGoal,
    saveMilestone,
    toggleMilestoneComplete,
    deleteMilestone,
  } = useApp();

  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(
    goals[0]?.id ?? null
  );

  // Goal Modal State
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [gTitle, setGTitle] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gCat, setGCat] = useState<GoalCategory>('Craft');
  const [gPrio, setGPrio] = useState<PriorityLevel>('High');
  const [gStatus, setGStatus] = useState<GoalStatus>('Active');
  const [gDate, setGDate] = useState(getPastDateString(-60));

  // Milestone Modal State
  const [msModalOpen, setMsModalOpen] = useState(false);
  const [msGoalId, setMsGoalId] = useState<string>('');
  const [editingMs, setEditingMs] = useState<Milestone | null>(null);
  const [mTitle, setMTitle] = useState('');
  const [mDesc, setMDesc] = useState('');
  const [mCriteria, setMCriteria] = useState('');
  const [mDeadline, setMDeadline] = useState(getPastDateString(-14));
  const [mXp, setMXp] = useState(200);

  const openCreateGoal = () => {
    setEditingGoal(null);
    setGTitle('');
    setGDesc('');
    setGCat('Craft');
    setGPrio('High');
    setGStatus('Active');
    setGDate(getPastDateString(-60));
    setGoalModalOpen(true);
  };

  const openEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setGTitle(goal.title);
    setGDesc(goal.description);
    setGCat(goal.category);
    setGPrio(goal.priority);
    setGStatus(goal.status);
    setGDate(goal.targetDate);
    setGoalModalOpen(true);
  };

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const storyId = mainStories[0]?.id ?? 'story-1';
    const goal: Goal = {
      id: editingGoal?.id ?? `goal-${Date.now()}`,
      mainStoryId: editingGoal?.mainStoryId ?? storyId,
      title: gTitle.trim(),
      description: gDesc.trim(),
      category: gCat,
      priority: gPrio,
      status: gStatus,
      targetDate: gDate,
      createdAt: editingGoal?.createdAt ?? new Date().toISOString(),
    };
    await saveGoal(goal);
    setExpandedGoalId(goal.id);
    setGoalModalOpen(false);
  };

  const openCreateMilestone = (goalId: string) => {
    setEditingMs(null);
    setMsGoalId(goalId);
    setMTitle('');
    setMDesc('');
    setMCriteria('');
    setMDeadline(getPastDateString(-14));
    setMXp(200);
    setMsModalOpen(true);
  };

  const openEditMilestone = (ms: Milestone) => {
    setEditingMs(ms);
    setMsGoalId(ms.goalId);
    setMTitle(ms.title);
    setMDesc(ms.description);
    setMCriteria(ms.completionCriteria);
    setMDeadline(ms.deadline);
    setMXp(ms.xpReward);
    setMsModalOpen(true);
  };

  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    const ms: Milestone = {
      id: editingMs?.id ?? `ms-${Date.now()}`,
      goalId: msGoalId,
      title: mTitle.trim(),
      description: mDesc.trim(),
      completionCriteria: mCriteria.trim(),
      deadline: mDeadline,
      status: editingMs?.status ?? 'Pending',
      completedAt: editingMs?.completedAt,
      xpReward: Number(mXp) || 150,
      xpAwarded: editingMs?.xpAwarded ?? false,
      createdAt: editingMs?.createdAt ?? new Date().toISOString(),
    };
    await saveMilestone(ms);
    setMsModalOpen(false);
  };

  const filteredGoals =
    categoryFilter === 'All'
      ? goals
      : goals.filter((g) => g.category === categoryFilter);

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
            Goals & Milestones
          </h1>
          <p className="text-sm text-titanium-400 mt-0.5">
            Break your Main Story into measurable goals and verifiable checkpoints.
          </p>
        </div>
        <button onClick={openCreateGoal} className="btn-primary text-xs">
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...CATEGORIES].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-300 ease-smooth ${
              categoryFilter === cat
                ? 'bg-systemCyan/15 text-systemCyan-light border-systemCyan/40'
                : 'bg-titanium-900 text-titanium-400 border-slateBorder hover:text-titanium-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Goals List */}
      <div className="space-y-4">
        {filteredGoals.length === 0 ? (
          <div className="titanium-panel p-10 text-center">
            <Target className="w-8 h-8 text-titanium-600 mx-auto mb-3" />
            <p className="text-sm text-titanium-400">
              No goals in this category yet. Create one to start tracking milestones.
            </p>
          </div>
        ) : (
          filteredGoals.map((goal) => {
            const goalMs = milestones.filter((m) => m.goalId === goal.id);
            const progress = calculateGoalProgress(goal, milestones, quests);
            const isExpanded = expandedGoalId === goal.id;

            return (
              <div key={goal.id} className="titanium-panel overflow-hidden">
                {/* Goal Header */}
                <div className="p-5 flex flex-col gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <button
                      onClick={() =>
                        setExpandedGoalId(isExpanded ? null : goal.id)
                      }
                      className="flex items-start gap-3 text-left flex-1 min-w-0"
                    >
                      <div className="mt-0.5 text-titanium-400">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-titanium-800 text-titanium-300 border border-slateBorder">
                            {goal.category}
                          </span>
                          <span
                            className={`text-[11px] font-mono px-2 py-0.5 rounded border ${
                              goal.priority === 'Critical'
                                ? 'bg-rose-950/60 text-rose-400 border-rose-500/30'
                                : goal.priority === 'High'
                                ? 'bg-amber-950/60 text-amber-400 border-amber-500/30'
                                : 'bg-titanium-800 text-titanium-400 border-slateBorder'
                            }`}
                          >
                            {goal.priority}
                          </span>
                          <span className="text-[11px] font-mono text-titanium-500">
                            {formatDaysRemaining(goal.targetDate)}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-titanium-50">
                          {goal.title}
                        </h3>
                        <p className="text-xs text-titanium-400 mt-1">
                          {goal.description}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => openEditGoal(goal)}
                        className="p-2 rounded-lg text-titanium-400 hover:text-titanium-100 hover:bg-titanium-800 transition-all duration-300 ease-smooth"
                        title="Edit Goal"
                        aria-label="Edit Goal"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-2 rounded-lg text-titanium-400 hover:text-rose-400 hover:bg-titanium-800 transition-all duration-300 ease-smooth"
                        title="Delete Goal"
                        aria-label="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <ProgressBar
                    value={progress}
                    label={`${goalMs.filter((m) => m.status === 'Completed').length}/${goalMs.length} Milestones Completed`}
                    showLabel
                    heightClass="h-2"
                  />
                </div>

                {/* Expanded Milestones */}
                {isExpanded && (
                  <div className="border-t border-slateBorder bg-titanium-950/50 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-titanium-400 flex items-center gap-1.5">
                        <Flag className="w-3.5 h-3.5 text-systemCyan-light" />
                        Milestones ({goalMs.length})
                      </span>
                      <button
                        onClick={() => openCreateMilestone(goal.id)}
                        className="btn-secondary text-xs py-1 px-2.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Milestone
                      </button>
                    </div>

                    {goalMs.length === 0 ? (
                      <p className="text-xs text-titanium-500 py-4 text-center">
                        No milestones yet. Add a checkpoint to track progress.
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {goalMs.map((ms) => {
                          const msProg = calculateMilestoneProgress(ms, quests);
                          const linkedCount = quests.filter(
                            (q) => q.milestoneId === ms.id
                          ).length;
                          const isDone = ms.status === 'Completed';

                          return (
                            <div
                              key={ms.id}
                              className={`p-3.5 rounded-xl border transition-all duration-300 ease-smooth ${
                                isDone
                                  ? 'bg-emerald-950/15 border-emerald-500/30'
                                  : 'bg-titanium-900/90 border-slateBorder'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <button
                                  onClick={() => toggleMilestoneComplete(ms.id)}
                                  className="flex items-start gap-3 text-left flex-1 min-w-0"
                                >
                                  {isDone ? (
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                                  ) : (
                                    <Circle className="w-5 h-5 text-titanium-500 shrink-0 mt-0.5" />
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p
                                      className={`text-sm font-medium ${
                                        isDone
                                          ? 'line-through text-titanium-400'
                                          : 'text-titanium-100'
                                      }`}
                                    >
                                      {ms.title}
                                    </p>
                                    {ms.completionCriteria && (
                                      <p className="text-xs text-titanium-400 mt-0.5">
                                        Criteria: {ms.completionCriteria}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-mono text-titanium-500">
                                      <span>{linkedCount} linked quests</span>
                                      <span>·</span>
                                      <span>
                                        {formatDaysRemaining(ms.deadline)}
                                      </span>
                                      <span>·</span>
                                      <span className="text-systemCyan-light">
                                        +{ms.xpReward} XP
                                      </span>
                                    </div>
                                  </div>
                                </button>

                                <div className="flex items-center gap-1 shrink-0">
                                  <span className="text-xs font-mono text-titanium-300 mr-2">
                                    {msProg}%
                                  </span>
                                  <button
                                    onClick={() => openEditMilestone(ms)}
                                    className="p-1.5 rounded text-titanium-400 hover:text-titanium-100 hover:bg-titanium-800"
                                    title="Edit Milestone"
                                    aria-label="Edit Milestone"
                                  >
                                    <Edit2 className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => deleteMilestone(ms.id)}
                                    className="p-1.5 rounded text-titanium-400 hover:text-rose-400 hover:bg-titanium-800"
                                    title="Delete Milestone"
                                    aria-label="Delete Milestone"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Goal Modal */}
      <Modal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title={editingGoal ? 'Edit Goal' : 'Create New Goal'}
        subtitle="Connect a measurable long-term objective to your Main Story."
      >
        <form onSubmit={handleSaveGoal} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Goal Title
            </label>
            <input
              className="input-titanium"
              value={gTitle}
              onChange={(e) => setGTitle(e.target.value)}
              placeholder="e.g., Ship Production AI Systems"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Description
            </label>
            <textarea
              className="input-titanium min-h-[80px]"
              value={gDesc}
              onChange={(e) => setGDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Category
              </label>
              <select
                className="input-titanium"
                value={gCat}
                onChange={(e) => setGCat(e.target.value as GoalCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Priority
              </label>
              <select
                className="input-titanium"
                value={gPrio}
                onChange={(e) => setGPrio(e.target.value as PriorityLevel)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Status
              </label>
              <select
                className="input-titanium"
                value={gStatus}
                onChange={(e) => setGStatus(e.target.value as GoalStatus)}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Target Date
              </label>
              <input
                type="date"
                className="input-titanium"
                value={gDate}
                onChange={(e) => setGDate(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setGoalModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingGoal ? 'Save Goal' : 'Create Goal'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Milestone Modal */}
      <Modal
        open={msModalOpen}
        onClose={() => setMsModalOpen(false)}
        title={editingMs ? 'Edit Milestone' : 'Add Milestone'}
        subtitle="Major checkpoint with clear completion criteria."
      >
        <form onSubmit={handleSaveMilestone} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Milestone Title
            </label>
            <input
              className="input-titanium"
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Completion Criteria
            </label>
            <input
              className="input-titanium"
              value={mCriteria}
              onChange={(e) => setMCriteria(e.target.value)}
              placeholder="How do you know this milestone is objectively done?"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Notes
            </label>
            <textarea
              className="input-titanium min-h-[70px]"
              value={mDesc}
              onChange={(e) => setMDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                Deadline
              </label>
              <input
                type="date"
                className="input-titanium"
                value={mDeadline}
                onChange={(e) => setMDeadline(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-titanium-300 mb-1.5">
                XP Reward
              </label>
              <input
                type="number"
                min={25}
                max={2000}
                step={25}
                className="input-titanium font-mono"
                value={mXp}
                onChange={(e) => setMXp(Number(e.target.value))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setMsModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingMs ? 'Save Milestone' : 'Add Milestone'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

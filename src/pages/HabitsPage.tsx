import React, { useState } from 'react';
import {
  Check,
  Edit2,
  Flame,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GoalCategory, Habit, HabitSchedule } from '../types';
import {
  calculateHabitStreak,
  getPastDateString,
  getTodayString,
  isHabitScheduledForDate,
} from '../utils/progression';
import { Modal } from '../components/ui/Modal';

const CATEGORIES: GoalCategory[] = [
  'Craft',
  'Career',
  'Health',
  'Intellect',
  'Wealth',
  'Mindset',
];
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const HabitsPage: React.FC = () => {
  const { habits, habitLogs, saveHabit, toggleHabitLog, deleteHabit } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Health');
  const [schedule, setSchedule] = useState<HabitSchedule>('daily');
  const [customDays, setCustomDays] = useState<number[]>([1, 3, 5]);
  const [xpPerCheckin, setXpPerCheckin] = useState(20);

  const past14Days = Array.from({ length: 14 }, (_, idx) =>
    getPastDateString(13 - idx)
  );
  const today = getTodayString();

  const openCreate = () => {
    setEditingHabit(null);
    setTitle('');
    setDescription('');
    setCategory('Health');
    setSchedule('daily');
    setCustomDays([1, 3, 5]);
    setXpPerCheckin(20);
    setModalOpen(true);
  };

  const openEdit = (h: Habit) => {
    setEditingHabit(h);
    setTitle(h.title);
    setDescription(h.description);
    setCategory(h.category);
    setSchedule(h.schedule);
    setCustomDays(h.customDays ?? [1, 3, 5]);
    setXpPerCheckin(h.xpPerCheckin);
    setModalOpen(true);
  };

  const toggleCustomDay = (dayIdx: number) => {
    setCustomDays((prev) =>
      prev.includes(dayIdx)
        ? prev.filter((d) => d !== dayIdx)
        : [...prev, dayIdx].sort()
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const habit: Habit = {
      id: editingHabit?.id ?? `hab-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category,
      schedule,
      customDays: schedule === 'custom' ? customDays : undefined,
      xpPerCheckin: Number(xpPerCheckin) || 20,
      archived: editingHabit?.archived ?? false,
      createdAt: editingHabit?.createdAt ?? new Date().toISOString(),
    };
    await saveHabit(habit);
    setModalOpen(false);
  };

  const activeHabits = habits.filter((h) => !h.archived);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
            Habits & Consistency
          </h1>
          <p className="text-sm text-titanium-400 mt-0.5">
            Track recurring behaviors, streaks, and 14-day execution history.
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary text-xs">
          <Plus className="w-4 h-4" />
          New Habit
        </button>
      </div>

      {/* Habit Cards */}
      {activeHabits.length === 0 ? (
        <div className="titanium-panel p-12 text-center">
          <Flame className="w-8 h-8 text-titanium-600 mx-auto mb-3" />
          <p className="text-sm text-titanium-400">
            No habits configured yet. Create your first recurring behavior.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {activeHabits.map((habit) => {
            const streak = calculateHabitStreak(habit, habitLogs);
            const doneToday = habitLogs.some(
              (l) => l.habitId === habit.id && l.date === today && l.completed
            );

            return (
              <div key={habit.id} className="titanium-panel p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-titanium-800 text-titanium-300 border border-slateBorder">
                        {habit.category}
                      </span>
                      <span className="text-[11px] font-mono text-titanium-400 capitalize">
                        {habit.schedule}
                      </span>
                      <span className="text-[11px] font-mono text-systemCyan-light">
                        +{habit.xpPerCheckin} XP / check-in
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-titanium-50">
                      {habit.title}
                    </h3>
                    {habit.description && (
                      <p className="text-xs text-titanium-400 mt-0.5">
                        {habit.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center gap-3 px-3 py-1.5 rounded-lg bg-titanium-950 border border-slateBorder text-xs font-mono">
                      <span className="inline-flex items-center gap-1 text-amber-400">
                        <Flame className="w-3.5 h-3.5" />
                        {streak.current}d streak
                      </span>
                      <span className="text-titanium-600">|</span>
                      <span className="text-titanium-300">
                        Best {streak.best}d
                      </span>
                      <span className="text-titanium-600">|</span>
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {streak.completionRate30d}%
                      </span>
                    </div>

                    <button
                      onClick={() => toggleHabitLog(habit.id, today)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-all ${
                        doneToday
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-systemCyan hover:bg-systemCyan-light text-white border-transparent shadow-glow-cyan'
                      }`}
                    >
                      {doneToday ? 'Checked In' : 'Check In Today'}
                    </button>

                    <button
                      onClick={() => openEdit(habit)}
                      className="p-2 rounded-lg text-titanium-400 hover:text-titanium-100 hover:bg-titanium-800"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="p-2 rounded-lg text-titanium-400 hover:text-rose-400 hover:bg-titanium-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 14-Day Interactive Grid */}
                <div className="pt-3 border-t border-slateBorder/70">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-titanium-500 mb-2.5">
                    Last 14 Days (Click any day to toggle)
                  </p>
                  <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
                    {past14Days.map((dateStr) => {
                      const scheduled = isHabitScheduledForDate(habit, dateStr);
                      const completed = habitLogs.some(
                        (l) =>
                          l.habitId === habit.id &&
                          l.date === dateStr &&
                          l.completed
                      );
                      const dayNum = dateStr.slice(8);
                      const isToday = dateStr === today;

                      return (
                        <button
                          key={dateStr}
                          onClick={() => toggleHabitLog(habit.id, dateStr)}
                          title={`${dateStr}${scheduled ? '' : ' (Rest day)'}`}
                          className={`h-10 rounded-lg border flex flex-col items-center justify-center text-[10px] font-mono transition-all ${
                            completed
                              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                              : scheduled
                              ? 'bg-titanium-950 border-slateBorder hover:border-slateBorderHover text-titanium-400'
                              : 'bg-titanium-950/40 border-slateBorder/40 text-titanium-600'
                          } ${isToday ? 'ring-1 ring-systemCyan-light/60' : ''}`}
                        >
                          <span>{dayNum}</span>
                          {completed && <Check className="w-3 h-3 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingHabit ? 'Edit Habit' : 'Create Habit'}
        subtitle="Build consistent daily or weekly behaviors."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Habit Name
            </label>
            <input
              className="input-titanium"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 60m Deep Focus Session"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Cue / Implementation Intention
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
                Category
              </label>
              <select
                className="input-titanium"
                value={category}
                onChange={(e) => setCategory(e.target.value as GoalCategory)}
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
                XP per Check-in
              </label>
              <input
                type="number"
                min={5}
                max={200}
                step={5}
                className="input-titanium font-mono"
                value={xpPerCheckin}
                onChange={(e) => setXpPerCheckin(Number(e.target.value))}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Schedule
            </label>
            <select
              className="input-titanium"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value as HabitSchedule)}
            >
              <option value="daily">Every Day</option>
              <option value="weekdays">Weekdays (Mon–Fri)</option>
              <option value="weekends">Weekends (Sat–Sun)</option>
              <option value="custom">Custom Days</option>
            </select>
          </div>
          {schedule === 'custom' && (
            <div className="flex flex-wrap gap-1.5">
              {DAY_LABELS.map((lbl, idx) => (
                <button
                  type="button"
                  key={lbl}
                  onClick={() => toggleCustomDay(idx)}
                  className={`px-2.5 py-1 rounded text-xs font-mono border ${
                    customDays.includes(idx)
                      ? 'bg-systemCyan/20 border-systemCyan text-systemCyan-light'
                      : 'bg-titanium-950 border-slateBorder text-titanium-400'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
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
              {editingHabit ? 'Save Habit' : 'Create Habit'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

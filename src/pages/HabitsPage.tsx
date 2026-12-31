import React, { useState } from 'react';
import { Check, Edit2, Flame, Plus, Trash2, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GoalCategory, Habit, HabitSchedule } from '../types';
import { calculateHabitStreak, getPastDateString, getTodayString, isHabitScheduledForDate } from '../utils/progression';
import { Modal } from '../components/ui/Modal';
import HeatmapSkyline from '../components/ui/HeatmapSkyline';

const CATEGORIES: GoalCategory[] = [
  'Craft',
  'Career',
  'Health',
  'Intellect',
  'Wealth',
  'Mindset',
];
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const HeatmapData = () => {
  const { habits, habitLogs } = useApp();
  const activeHabits = habits.filter((h) => !h.archived);
  
  // Create sample data for demonstration
  const today = new Date().toISOString().split('T')[0];
  const past14Days = Array.from({ length: 14 }, (_, idx) => {
    const date = new Date();
    date.setDate(date.getDate() - idx);
    return date.toISOString().split('T')[0];
  });

  // Create sample habit data with daily counts
  const sampleData = past14Days.map(date => {
    // Simulate habit activity - some days have more activity than others
    const baseActivity = Math.floor(Math.random() * 10) + 1; // 1-10 checks
    const isWeekend = ['Sat', 'Sun'].includes(date.split('-')[5]);
    const adjustment = isWeekend ? 0.5 : 1;
    
    return {
      date,
      count: Math.floor(baseActivity * adjustment),
      label: date
    };
  });

  return (
    <div className="pt-8 bg-titanium-50 rounded-lg shadow-sm p-6">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="text-sm text-titanium-400">
          Daily Habit Activity Heatmap
        </div>
        <div className="text-sm text-titanium-400">
          Visualize your consistency over the past 14 days
        </div>
      </div>
      
      <HeatmapSkyline 
        days={sampleData} 
        width={600} 
        height={300} 
        className="rounded-lg shadow-md"
      />
      
      <div className="mt-4 text-sm text-titanium-400">
        <span className="text-emerald-400">🔥</span> Your streak: <span className="text-titanium-500">{activeHabits.length > 0 ? calculateHabitStreak(activeHabits[0], habitLogs).current : 0} days</span>
      </div>
    </div>
  );
};

export default function HabitsPage() {
  const { 
    habits, 
    saveHabit, 
    toggleHabitLog, 
    deleteHabit, 
    habitLogs,
  } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [newHabit, setNewHabit] = useState({
    title: '',
    description: '',
    schedule: 'daily' as HabitSchedule,
    xpPerCheckin: 20,
    category: 'Health' as GoalCategory,
  });

  const activeHabits = habits.filter((h) => !h.archived);
  const today = getTodayString();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabit.title.trim()) return;
    if (editingHabit) {
      saveHabit({ ...editingHabit, ...newHabit });
    } else {
      saveHabit({ ...newHabit, id: crypto.randomUUID(), createdAt: new Date().toISOString(), archived: false });
    }
    setShowModal(false);
    setNewHabit({ title: '', description: '', schedule: 'daily', xpPerCheckin: 20, category: 'Health' });
    setEditingHabit(null);
  };

  const handleCheckin = (habit: Habit) => {
    const alreadyDone = habitLogs.some(
      (log) => log.habitId === habit.id && log.date === today
    );
    if (alreadyDone) return;

    toggleHabitLog(habit.id);
  };

  const isScheduledToday = (habit: Habit) => isHabitScheduledForDate(habit, today);
  const isCompletedToday = (habit: Habit) =>
    habitLogs.some((log) => log.habitId === habit.id && log.date === today);
  const getStreak = (habit: Habit) => calculateHabitStreak(habit, habitLogs).current;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <HeatmapData />
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-titanium-100">Habits</h1>
        <button
          onClick={() => {
            setEditingHabit(null);
            setNewHabit({ title: '', description: '', schedule: 'daily', xpPerCheckin: 20, category: 'Health' });
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Habit
        </button>
      </div>

      {activeHabits.length === 0 ? (
        <div className="text-center py-12 bg-titanium-800/50 rounded-lg border border-titanium-700">
          <Flame className="w-12 h-12 mx-auto mb-4 text-titanium-500" />
          <p className="text-titanium-300 mb-4">No habits yet. Start building your routine!</p>
          <button
            onClick={() => {
              setEditingHabit(null);
              setNewHabit({ title: '', description: '', schedule: 'daily', xpPerCheckin: 20, category: 'Health' });
              setShowModal(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Create Your First Habit
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeHabits.map((habit) => {
            const completed = isCompletedToday(habit);
            const scheduled = isScheduledToday(habit);
            const currentStreak = getStreak(habit);

            return (
              <div
                key={habit.id}
                className={`relative flex items-center justify-between p-4 rounded-lg border transition-all ${
                  scheduled
                    ? completed
                      ? 'bg-emerald-500/10 border-emerald-500/30'
                      : 'bg-titanium-800/50 border-titanium-700'
                    : 'bg-titanium-800/30 border-titanium-700/50 opacity-60'
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleCheckin(habit)}
                    disabled={!scheduled || completed}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                      completed
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : scheduled
                        ? 'bg-titanium-700 text-titanium-300 border-titanium-600 hover:bg-titanium-600'
                        : 'bg-titanium-800 text-titanium-500 border-titanium-700 cursor-not-allowed'
                    }`}
                  >
                    {completed ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Flame className="w-5 h-5" />
                    )}
                  </button>
                  <div>
                    <h3 className="font-medium text-titanium-100">{habit.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-titanium-400 mt-1">
                      <span className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${
                          habit.category === 'Health' && 'bg-emerald-500'
                        } ${habit.category === 'Wealth' && 'bg-amber-500'}
                        ${habit.category === 'Craft' && 'bg-blue-500'}
                        ${habit.category === 'Career' && 'bg-purple-500'}
                        ${habit.category === 'Intellect' && 'bg-cyan-500'}
                        ${habit.category === 'Mindset' && 'bg-pink-500'}`} />
                        {habit.category}
                      </span>
                      <span>⚡ +{habit.xpPerCheckin} XP</span>
                      {currentStreak > 0 && (
                        <span className="flex items-center gap-1 text-emerald-400">
                          <Flame className="w-3 h-3" />
                          {currentStreak} day streak
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingHabit(habit);
                      setNewHabit({
                        title: habit.title,
                        description: habit.description,
                        schedule: habit.schedule,
                        xpPerCheckin: habit.xpPerCheckin,
                        category: habit.category,
                      });
                      setShowModal(true);
                    }}
                    className="p-2 text-titanium-400 hover:text-titanium-100 hover:bg-titanium-700 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => deleteHabit(habit.id)}
                    className="p-2 text-titanium-400 hover:text-red-400 hover:bg-titanium-700 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title={editingHabit ? 'Edit Habit' : 'New Habit'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-titanium-300 mb-1">Habit Name</label>
            <input
              type="text"
              value={newHabit.title}
              onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
              className="w-full bg-titanium-800 border border-titanium-700 rounded-lg px-4 py-2 text-titanium-100 placeholder-titanium-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="e.g., Morning Run"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm text-titanium-300 mb-1">Description</label>
            <textarea
              value={newHabit.description}
              onChange={(e) => setNewHabit({ ...newHabit, description: e.target.value })}
              className="w-full bg-titanium-800 border border-titanium-700 rounded-lg px-4 py-2 text-titanium-100 placeholder-titanium-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Optional description"
              rows={3}
            />
          </div>
          <div>
            <label className="block text-sm text-titanium-300 mb-1">Category</label>
            <select
              value={newHabit.category}
              onChange={(e) => setNewHabit({ ...newHabit, category: e.target.value as GoalCategory })}
              className="w-full bg-titanium-800 border border-titanium-700 rounded-lg px-4 py-2 text-titanium-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-titanium-300 mb-1">Schedule</label>
            <select
              value={newHabit.schedule}
              onChange={(e) => setNewHabit({ ...newHabit, schedule: e.target.value as HabitSchedule })}
              className="w-full bg-titanium-800 border border-titanium-700 rounded-lg px-4 py-2 text-titanium-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="daily">Daily</option>
              <option value="weekdays">Weekdays Only</option>
              <option value="weekends">Weekends Only</option>
              <option value="custom">Custom Days</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-titanium-300 mb-1">XP per Check-in</label>
            <input
              type="number"
              min="1"
              max="1000"
              value={newHabit.xpPerCheckin}
              onChange={(e) => setNewHabit({ ...newHabit, xpPerCheckin: parseInt(e.target.value) })}
              className="w-full bg-titanium-800 border border-titanium-700 rounded-lg px-4 py-2 text-titanium-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="px-4 py-2 bg-titanium-700 hover:bg-titanium-600 text-titanium-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg transition-colors"
            >
              {editingHabit ? 'Save Changes' : 'Create Habit'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
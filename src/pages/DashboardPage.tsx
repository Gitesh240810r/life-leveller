import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Plus,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageRoute } from '../types';
import {
  calculateGoalProgress,
  calculateHabitStreak,
  calculateMainStoryProgress,
  DIFFICULTY_META,
  formatDaysRemaining,
  getHabitDailyGold,
  getTodayString,
  isHabitScheduledForDate,
  isQuestCompletedToday,
} from '../utils/progression';
import { ProgressBar } from '../components/ui/ProgressBar';
import { STORY_COVER_IMAGE } from '../db/seed';

interface DashboardPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const {
    mainStories,
    goals,
    milestones,
    quests,
    habits,
    habitLogs,
    xpTransactions,
    levelInfo,
    dailyGold,
    dailyGoldEarned,
    toggleQuestComplete,
    toggleHabitLog,
  } = useApp();

  const story = mainStories[0];
  const storyProgress = story
    ? calculateMainStoryProgress(story.id, goals, milestones, quests)
    : 0;

  const today = getTodayString();

  const dailyQuests = quests.filter((q) => q.horizon === 'Daily');
  const dailyDoneCount = dailyQuests.filter((q) =>
    isQuestCompletedToday(q)
  ).length;

  const activeGoals = goals.filter((g) => g.status === 'Active');

  const activeStrategicQuests = quests
    .filter(
      (q) =>
        (q.horizon === 'Quarterly' ||
          q.horizon === 'Monthly' ||
          q.horizon === 'Weekly') &&
        q.status === 'Active'
    )
    .slice(0, 5);

  const todaysHabits = habits.filter(
    (h) => !h.archived && isHabitScheduledForDate(h, today)
  );

  const isHabitDoneToday = (habitId: string) =>
    habitLogs.some(
      (l) => l.habitId === habitId && l.date === today && l.completed
    );

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
            Command Center
          </h1>
          <p className="text-sm text-titanium-400 mt-0.5">
            Daily execution aligned with your overarching Main Story.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('quests')}
            className="btn-secondary text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            New Quest
          </button>
          <button
            onClick={() => onNavigate('journal')}
            className="btn-primary text-xs"
          >
            Log Reflection
          </button>
        </div>
      </div>

      {/* Main Story Hero + Progression Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 titanium-panel overflow-hidden relative flex flex-col justify-between min-h-[220px]">
          <div
            className="absolute inset-0 bg-cover bg-[center_58%] opacity-80 pointer-events-none"
            style={{ backgroundImage: `url(${story?.coverImage || STORY_COVER_IMAGE})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-titanium-950 via-titanium-950/80 to-titanium-950/5 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-titanium-950/75 via-transparent to-transparent pointer-events-none" />
          <div className="relative z-10 p-6 flex flex-col h-full justify-between gap-5">
            <div className="flex items-start justify-between gap-4">
              <div className="max-w-xl">
                <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-systemCyan-light mb-2 [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Main Story Arc</span>
                </div>
                <h2 className="text-xl font-display font-bold text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.85)]">
                  {story?.title ?? 'Define Your Main Story'}
                </h2>
                <p className="text-sm text-titanium-100/90 mt-1.5 leading-relaxed [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]">
                  {story?.visionStatement ??
                    'Set your overarching life vision to anchor every goal and daily quest.'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('main-story')}
                className="btn-ghost text-xs shrink-0 border border-slateBorder bg-titanium-950/60 backdrop-blur-sm"
              >
                View Arc <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-titanium-200 [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]">
                  Story Completion ({activeGoals.length} active goals)
                </span>
                <span className="font-mono font-semibold text-systemCyan-light [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]">
                  {storyProgress}%
                </span>
              </div>
              <ProgressBar value={storyProgress} heightClass="h-2" />
            </div>
          </div>
        </div>

        {/* Level & Rank Status */}
        <div className="titanium-panel p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-titanium-400">
                System Status
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-semibold bg-systemCyan/15 text-systemCyan-light border border-systemCyan/30">
                {levelInfo.rank}-Rank
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-display font-bold text-titanium-50">
                LVL {levelInfo.level}
              </span>
              <span className="text-sm text-titanium-300 font-medium">
                {levelInfo.rankTitle}
              </span>
            </div>
            <p className="text-xs text-titanium-400 mt-2 font-mono">
              {levelInfo.totalXp.toLocaleString()} Total XP Earned
            </p>
            <p className="text-xs text-amber-400 mt-1 font-mono">
              ◆ {dailyGold} / {dailyGoldEarned} Daily Gold available
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <ProgressBar
              value={levelInfo.currentLevelXp}
              max={levelInfo.xpForNextLevel}
              label={`Next Level (${levelInfo.xpForNextLevel - levelInfo.currentLevelXp} XP left)`}
              heightClass="h-2"
            />
            <button
              onClick={() => onNavigate('progress')}
              className="w-full btn-secondary text-xs justify-between"
            >
              <span>View Achievements & Rewards</span>
              <Sparkles className="w-3.5 h-3.5 text-systemCyan-light" />
            </button>
          </div>
        </div>
      </div>

      {/* Middle Grid: Daily Quests & Today's Habits */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Daily Quests */}
        <div className="titanium-panel p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-systemCyan-light" />
              <h3 className="text-sm font-semibold text-titanium-100">
                Daily Quests
              </h3>
              <span className="text-xs font-mono text-titanium-400 bg-titanium-950 px-2 py-0.5 rounded border border-slateBorder">
                {dailyDoneCount}/{dailyQuests.length}
              </span>
            </div>
            <button
              onClick={() => onNavigate('quests')}
              className="text-xs text-systemCyan-light hover:underline"
            >
              Quest Board
            </button>
          </div>

          {dailyQuests.length === 0 ? (
            <p className="text-sm text-titanium-500 py-6 text-center">
              No daily quests configured. Add one in Quest Board.
            </p>
          ) : (
            <div className="flex-1 rounded-xl border border-slateBorder/70 bg-titanium-950/40 divide-y divide-slateBorder/60 overflow-hidden">
              {dailyQuests.map((q) => {
                const done = isQuestCompletedToday(q);
                const diff = DIFFICULTY_META[q.difficulty];
                return (
                  <button
                    key={q.id}
                    onClick={() => toggleQuestComplete(q.id)}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2.5 transition-all duration-300 ease-smooth ${
                      done
                        ? 'opacity-55'
                        : 'hover:bg-titanium-850/60'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-titanium-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          done
                            ? 'line-through text-titanium-500'
                            : 'text-titanium-100'
                        }`}
                      >
                        {q.title}
                      </p>
                      <p className="text-xs text-titanium-500 truncate mt-0.5">
                        {q.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-[11px] font-mono px-1.5 py-0.5 rounded border ${diff.badgeClass}`}
                      >
                        {q.difficulty}
                      </span>
                      <div className="text-right">
                        <span className="block text-xs font-mono text-systemCyan-light font-medium">
                          +{q.xpReward} XP
                        </span>
                        <span className="block text-[10px] font-mono text-amber-400">
                          +{diff.gold} Gold
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Today's Habits */}
        <div className="titanium-panel p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-semibold text-titanium-100">
                Today&apos;s Habits
              </h3>
            </div>
            <button
              onClick={() => onNavigate('habits')}
              className="text-xs text-systemCyan-light hover:underline"
            >
              All Habits
            </button>
          </div>

          {todaysHabits.length === 0 ? (
            <p className="text-sm text-titanium-500 py-6 text-center">
              No habits scheduled for today.
            </p>
          ) : (
            <div className="flex-1 rounded-xl border border-slateBorder/70 bg-titanium-950/40 divide-y divide-slateBorder/60 overflow-hidden">
              {todaysHabits.map((habit) => {
                const done = isHabitDoneToday(habit.id);
                const streak = calculateHabitStreak(habit, habitLogs);
                return (
                  <button
                    key={habit.id}
                    onClick={() => toggleHabitLog(habit.id, today)}
                    className={`w-full text-left flex items-center gap-3 px-3 py-2.5 transition-all duration-300 ease-smooth ${
                      done
                        ? 'bg-emerald-950/20'
                        : 'hover:bg-titanium-850/60'
                    }`}
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-titanium-500 shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-titanium-100 truncate">
                        {habit.title}
                      </p>
                      <p className="text-xs text-titanium-500 mt-0.5">
                        {habit.category} · {streak.completionRate30d}% (30d)
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-amber-400 bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 rounded">
                        <Flame className="w-3 h-3" />
                        {streak.current}d
                      </span>
                      <div className="text-right">
                        <span className="block text-xs font-mono text-titanium-400">
                          +{habit.xpPerCheckin} XP
                        </span>
                        <span className="block text-[10px] font-mono text-amber-400">
                          +{getHabitDailyGold(habit, today)} Gold
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Grid: Active Goals & Current Strategic Quests */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Active Goals */}
        <div className="titanium-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-systemViolet-light" />
              <h3 className="text-sm font-semibold text-titanium-100">
                Active Goals
              </h3>
            </div>
            <button
              onClick={() => onNavigate('goals')}
              className="text-xs text-systemCyan-light hover:underline"
            >
              Manage Goals
            </button>
          </div>
          <div className="divide-y divide-slateBorder/60">
            {activeGoals.slice(0, 4).map((goal) => {
              const progress = calculateGoalProgress(goal, milestones, quests);
              const msCount = milestones.filter(
                (m) => m.goalId === goal.id
              ).length;
              return (
                <div
                  key={goal.id}
                  onClick={() => onNavigate('goals')}
                  className="py-3 first:pt-0 last:pb-0 cursor-pointer"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-titanium-100 truncate">
                        {goal.title}
                      </p>
                      <p className="text-xs text-titanium-500 mt-0.5">
                        {goal.category} · {msCount} Milestones ·{' '}
                        {formatDaysRemaining(goal.targetDate)}
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-titanium-200 ml-3">
                      {progress}%
                    </span>
                  </div>
                  <ProgressBar value={progress} heightClass="h-1.5" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent XP Ledger & Strategic Quests */}
        <div className="titanium-panel p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-titanium-100">
              Active Strategic Quests
            </h3>
            <button
              onClick={() => onNavigate('quests')}
              className="text-xs text-systemCyan-light hover:underline"
            >
              View All
            </button>
          </div>
          <div className="mb-5 rounded-xl border border-slateBorder/70 bg-titanium-950/40 divide-y divide-slateBorder/60 overflow-hidden">
            {activeStrategicQuests.length === 0 ? (
              <p className="text-sm text-titanium-500 py-4 text-center">
                All strategic quests completed!
              </p>
            ) : (
              activeStrategicQuests.map((q) => (
                <div
                  key={q.id}
                  className="flex items-center justify-between px-3 py-2.5"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-sm font-medium text-titanium-100 truncate">
                      {q.title}
                    </p>
                    <p className="text-xs text-titanium-500 mt-0.5">
                      {q.horizon} · {formatDaysRemaining(q.deadline)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-[11px] font-mono px-1.5 py-0.5 rounded border ${
                        DIFFICULTY_META[q.difficulty].badgeClass
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    <button
                      onClick={() => toggleQuestComplete(q.id)}
                      className="text-xs px-2.5 py-1 rounded-lg bg-titanium-800 hover:bg-systemCyan hover:text-white text-titanium-200 border border-slateBorder transition-all duration-300 ease-smooth"
                    >
                      Complete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-3 border-t border-slateBorder">
            <p className="text-xs font-mono uppercase tracking-wider text-titanium-500 mb-2">
              Recent XP Activity
            </p>
            <div className="space-y-1.5">
              {xpTransactions.slice(0, 3).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-titanium-400 truncate pr-3">
                    {tx.description}
                  </span>
                  <span
                    className={`font-mono font-medium shrink-0 ${
                      tx.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} XP
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

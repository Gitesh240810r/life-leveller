import {
  CustomReward,
  Goal,
  GoalCategory,
  Habit,
  HabitLog,
  Milestone,
  Quest,
  QuestDifficulty,
  XpTransaction,
} from '../types';

export const DIFFICULTY_META: Record<
  QuestDifficulty,
  { label: string; xp: number; gold: number; badgeClass: string; color: string }
> = {
  E: {
    label: 'E-Rank · Routine',
    xp: 25,
    gold: 5,
    badgeClass: 'bg-titanium-800 text-titanium-300 border-titanium-600/50',
    color: '#94a3b8',
  },
  D: {
    label: 'D-Rank · Standard',
    xp: 50,
    gold: 10,
    badgeClass: 'bg-emerald-950/60 text-emerald-400 border-emerald-500/30',
    color: '#34d399',
  },
  C: {
    label: 'C-Rank · Challenging',
    xp: 100,
    gold: 20,
    badgeClass: 'bg-sky-950/60 text-sky-400 border-sky-500/30',
    color: '#38bdf8',
  },
  B: {
    label: 'B-Rank · Hard',
    xp: 200,
    gold: 35,
    badgeClass: 'bg-indigo-950/60 text-indigo-400 border-indigo-500/30',
    color: '#818cf8',
  },
  A: {
    label: 'A-Rank · Elite',
    xp: 350,
    gold: 50,
    badgeClass: 'bg-violet-950/60 text-violet-400 border-violet-500/30',
    color: '#a78bfa',
  },
  S: {
    label: 'S-Rank · Sovereign',
    xp: 600,
    gold: 75,
    badgeClass: 'bg-amber-950/60 text-amber-400 border-amber-500/40',
    color: '#fbbf24',
  },
};

export const HABIT_CATEGORY_GOLD: Record<GoalCategory, number> = {
  Career: 50,
  Health: 30,
  Intellect: 40,
  Wealth: 60,
  Craft: 20,
  Mindset: 25,
};

export const SCHEDULED_HABIT_GOLD_BONUS = 10;

export function getHabitDailyGold(habit: Habit, dateStr: string): number {
  return (
    (HABIT_CATEGORY_GOLD[habit.category] ?? 0) +
    (isHabitScheduledForDate(habit, dateStr) ? SCHEDULED_HABIT_GOLD_BONUS : 0)
  );
}

export function getRewardGoldCost(reward: CustomReward): number {
  return reward.goldCost ?? reward.difficultyCost ?? 0;
}

export function getLocalDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isQuestCompletedOnDate(quest: Quest, dateStr: string): boolean {
  if (quest.isRecurring && quest.horizon === 'Daily') {
    return quest.lastCompletedDate === dateStr;
  }
  if (quest.lastCompletedDate) {
    return quest.lastCompletedDate === dateStr && quest.status === 'Completed';
  }
  if (quest.status !== 'Completed' || !quest.completedAt) return false;
  const completedDate = new Date(quest.completedAt);
  if (Number.isNaN(completedDate.getTime())) return false;
  return getLocalDateString(completedDate) === dateStr;
}

export interface LevelInfo {
  level: number;
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'Monarch';
  rankTitle: string;
  totalXp: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  progressPercent: number;
}

export function xpRequiredForLevel(level: number): number {
  if (level <= 1) return 0;
  // Smooth RPG curve: Level 2 = 150, Level 3 = 380, Level 5 = 1100, Level 10 = 4200
  return Math.floor(100 * Math.pow(level - 1, 1.45) + 50 * (level - 1));
}

export function calculateLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, totalXp);
  let level = 1;
  while (xpRequiredForLevel(level + 1) <= safeXp && level < 100) {
    level++;
  }

  const currentFloor = xpRequiredForLevel(level);
  const nextFloor = xpRequiredForLevel(level + 1);
  const span = Math.max(1, nextFloor - currentFloor);
  const currentLevelXp = safeXp - currentFloor;
  const progressPercent = Math.min(100, Math.round((currentLevelXp / span) * 100));

  let rank: LevelInfo['rank'] = 'E';
  let rankTitle = 'Awakened Initiate';

  if (level >= 40) {
    rank = 'Monarch';
    rankTitle = 'Shadow Sovereign';
  } else if (level >= 25) {
    rank = 'S';
    rankTitle = 'S-Rank Apex';
  } else if (level >= 18) {
    rank = 'A';
    rankTitle = 'A-Rank Vanguard';
  } else if (level >= 12) {
    rank = 'B';
    rankTitle = 'B-Rank Tactician';
  } else if (level >= 7) {
    rank = 'C';
    rankTitle = 'C-Rank Specialist';
  } else if (level >= 3) {
    rank = 'D';
    rankTitle = 'D-Rank Pathfinder';
  }

  return {
    level,
    rank,
    rankTitle,
    totalXp: safeXp,
    currentLevelXp,
    xpForNextLevel: span,
    progressPercent,
  };
}

export function getTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPastDateString(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function isQuestCompletedToday(quest: Quest): boolean {
  if (quest.isRecurring && quest.horizon === 'Daily') {
    return quest.lastCompletedDate === getTodayString();
  }
  return quest.status === 'Completed';
}

export function calculateMilestoneProgress(
  milestone: Milestone,
  quests: Quest[]
): number {
  if (milestone.status === 'Completed') return 100;
  const linked = quests.filter((q) => q.milestoneId === milestone.id);
  if (linked.length === 0) {
    return milestone.status === 'In Progress' ? 35 : 0;
  }
  const done = linked.filter((q) => isQuestCompletedToday(q)).length;
  return Math.round((done / linked.length) * 100);
}

export function calculateGoalProgress(
  goal: Goal,
  milestones: Milestone[],
  quests: Quest[]
): number {
  if (goal.status === 'Completed') return 100;
  const goalMilestones = milestones.filter((m) => m.goalId === goal.id);
  if (goalMilestones.length === 0) return 0;

  const totalProgress = goalMilestones.reduce(
    (sum, m) => sum + calculateMilestoneProgress(m, quests),
    0
  );
  return Math.round(totalProgress / goalMilestones.length);
}

export function calculateMainStoryProgress(
  mainStoryId: string,
  goals: Goal[],
  milestones: Milestone[],
  quests: Quest[]
): number {
  const connected = goals.filter(
    (g) => g.mainStoryId === mainStoryId && g.status !== 'Archived'
  );
  if (connected.length === 0) return 0;
  const total = connected.reduce(
    (sum, g) => sum + calculateGoalProgress(g, milestones, quests),
    0
  );
  return Math.round(total / connected.length);
}

export function isHabitScheduledForDate(habit: Habit, dateStr: string): boolean {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dayOfWeek = new Date(y, m - 1, d).getDay(); // 0=Sun..6=Sat

  if (habit.schedule === 'daily') return true;
  if (habit.schedule === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
  if (habit.schedule === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
  if (habit.schedule === 'custom') {
    return (habit.customDays ?? []).includes(dayOfWeek);
  }
  return true;
}

export function calculateHabitStreak(
  habit: Habit,
  logs: HabitLog[]
): { current: number; best: number; completionRate30d: number } {
  const completedDates = new Set(
    logs.filter((l) => l.habitId === habit.id && l.completed).map((l) => l.date)
  );

  // Current streak counting backwards from today (allowing today to be pending if yesterday was done)
  let current = 0;
  const today = getTodayString();
  let startOffset = completedDates.has(today) ? 0 : 1;

  for (let i = startOffset; i < 365; i++) {
    const dateStr = getPastDateString(i);
    if (!isHabitScheduledForDate(habit, dateStr)) {
      continue;
    }
    if (completedDates.has(dateStr)) {
      current++;
    } else {
      break;
    }
  }

  // Best streak over past 365 days
  let best = 0;
  let running = 0;
  for (let i = 364; i >= 0; i--) {
    const dateStr = getPastDateString(i);
    if (!isHabitScheduledForDate(habit, dateStr)) {
      continue;
    }
    if (completedDates.has(dateStr)) {
      running++;
      if (running > best) best = running;
    } else {
      running = 0;
    }
  }

  // 30-day scheduled completion rate
  let scheduled30 = 0;
  let done30 = 0;
  for (let i = 0; i < 30; i++) {
    const dateStr = getPastDateString(i);
    if (isHabitScheduledForDate(habit, dateStr)) {
      scheduled30++;
      if (completedDates.has(dateStr)) done30++;
    }
  }

  const completionRate30d =
    scheduled30 === 0 ? 0 : Math.round((done30 / scheduled30) * 100);

  return { current, best, completionRate30d };
}

export function calculateTotalXpFromTransactions(
  transactions: XpTransaction[]
): number {
  return Math.max(
    0,
    transactions.reduce((acc, t) => acc + t.amount, 0)
  );
}

export function formatDaysRemaining(targetDate: string): string {
  if (!targetDate) return 'No target date';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate + 'T00:00:00');
  const diffDays = Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return `${Math.abs(diffDays)}d overdue`;
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return '1d left';
  return `${diffDays}d left`;
}

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import confetti from 'canvas-confetti';
import {
  Achievement,
  AppDatabaseExport,
  CustomReward,
  Goal,
  Habit,
  HabitLog,
  JournalEntry,
  MainStory,
  Milestone,
  Quest,
  UserSettings,
  XpTransaction,
} from '../types';
import {
  clearAllStores,
  deleteFromStore,
  exportDatabase,
  getAllFromStore,
  importDatabase,
  putInStore,
} from '../db/database';
import { buildSeedData } from '../db/seed';
import {
  calculateHabitStreak,
  calculateLevelInfo,
  calculateTotalXpFromTransactions,
  getTodayString,
  isQuestCompletedToday,
  LevelInfo,
} from '../utils/progression';
import { playSystemChime } from '../utils/sound';

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
  type: 'xp' | 'levelup' | 'achievement' | 'info' | 'warning';
}

interface AppContextValue {
  loading: boolean;
  mainStories: MainStory[];
  goals: Goal[];
  milestones: Milestone[];
  quests: Quest[];
  habits: Habit[];
  habitLogs: HabitLog[];
  journals: JournalEntry[];
  achievements: Achievement[];
  rewards: CustomReward[];
  xpTransactions: XpTransaction[];
  settings: UserSettings;
  levelInfo: LevelInfo;
  totalXp: number;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;

  // Main Story CRUD
  saveMainStory: (story: MainStory) => Promise<void>;

  // Goal CRUD
  saveGoal: (goal: Goal) => Promise<void>;
  deleteGoal: (goalId: string) => Promise<void>;

  // Milestone CRUD
  saveMilestone: (milestone: Milestone) => Promise<void>;
  toggleMilestoneComplete: (milestoneId: string) => Promise<void>;
  deleteMilestone: (milestoneId: string) => Promise<void>;

  // Quest CRUD
  saveQuest: (quest: Quest) => Promise<void>;
  toggleQuestComplete: (questId: string) => Promise<void>;
  deleteQuest: (questId: string) => Promise<void>;

  // Habit CRUD
  saveHabit: (habit: Habit) => Promise<void>;
  toggleHabitLog: (habitId: string, date?: string) => Promise<void>;
  deleteHabit: (habitId: string) => Promise<void>;

  // Journal CRUD
  saveJournal: (entry: JournalEntry) => Promise<void>;
  deleteJournal: (entryId: string) => Promise<void>;


  // Rewards
  const saveReward = useCallback(async (reward: CustomReward) => {
    await putInStore('rewards', reward);
    setRewards((prev) => {
      const exists = prev.some((r) => r.id === reward.id);
      return exists
        ? prev.map((r) => (r.id === reward.id ? reward : r))
        : [...prev, reward];
    });
  }, []);

  // Daily difficulty points based on habit category + schedule bonus
  const CATEGORY_DIFFICULTY: Record<GoalCategory, number> = {
    'Career': 50,
    'Health': 30,
    'Intellect': 40,
    'Wealth': 60,
    'Craft': 20,
    'Mindset': 25,
  };

  const getDailyDifficultyPoints = (logs: HabitLog[], today: string): number => {
    let total = 0;
    for (const log of logs) {
      if (log.date !== today) continue;
      for (const habit of activeHabits) {
        if (habit.id === log.habitId) {
          total += CATEGORY_DIFFICULTY[habit.category] ?? 0;
          break;
        }
      }
    }
    for (const habit of activeHabits) {
      if (isHabitScheduledForDate(habit, today)) {
        total += 10;
      }
    }
    return total;
  };

  const claimReward = useCallback(
    async (rewardId: string) => {
      const reward = rewards.find((r) => r.id === rewardId);
      if (!reward) return;

      if (totalXp < reward.costXp) {
        pushToast({
          title: 'Insufficient XP',
          subtitle: `Need ${reward.costXp - totalXp} more XP to claim.`,
          type: 'warning',
        });
        return;

      const today = getTodayString();
      const currentDayDifficultyPoints = getDailyDifficultyPoints(habitLogs, today);

      if (currentDayDifficultyPoints < reward.difficultyCost) {
        pushToast({
          title: 'Insufficient Difficulty Points',
          subtitle: `Need ${reward.difficultyCost - currentDayDifficultyPoints} more difficulty points to claim.`,
          type: 'warning',
        });
        return;

      const updated: CustomReward = {
        ...reward,
        claimedCount: reward.claimedCount + 1,
        lastClaimedAt: new Date().toISOString(),
        difficultyCost: reward.difficultyCost,
      };
      await putInStore('rewards', updated);
      setRewards((prev) =>
        prev.map((r) => (r.id === rewardId ? updated : r))
      );

      playSystemChime(settings.soundEnabled, 'levelup');
      pushToast({
        title: `Reward Claimed: ${reward.title}`,
        subtitle: `Enjoy your earned reward! (Total XP preserved)`,
        type: 'info',
      });
    }, [pushToast, rewards, settings.soundEnabled, totalXp, habitLogs, activeHabits]
  );
  const deleteReward = useCallback(async (rewardId: string) => {
    await deleteFromStore('rewards', rewardId);
    setRewards((prev) => prev.filter((r) => r.id !== rewardId));
  }, []);


  // Export & Import
  const exportAllData = useCallback(async () => {
    return exportDatabase();
  }, []);

  const importAllData = useCallback(
    async (data: AppDatabaseExport) => {
      await importDatabase(data);
      await loadFromDB();
      pushToast({
        title: 'Database Imported',
        subtitle: 'All progression records restored cleanly.',
        type: 'info',
      });
    },
    [loadFromDB, pushToast]
  );

  const resetToDemoData = useCallback(async () => {
    const seed = buildSeedData();
    await importDatabase(seed);
    await loadFromDB();
    pushToast({
      title: 'Demo Progression Loaded',
      subtitle: 'Starter Main Story, Goals, and Quests restored.',
      type: 'info',
    });
  }, [loadFromDB, pushToast]);

  const wipeAllData = useCallback(async () => {
    await clearAllStores();
    const blankSettings: UserSettings = {
      ...DEFAULT_SETTINGS,
      seeded: true,
    };
    await putInStore('settings', blankSettings);
    const blankStory: MainStory = {
      id: `story-${Date.now()}`,
      title: 'My Main Story',
      visionStatement: 'Define your overarching life vision.',
      description: 'Connect your goals, milestones, and daily quests here.',
      coverImage:
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1400&q=80',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await putInStore('mainStories', blankStory);
    await loadFromDB();
    pushToast({
      title: 'Workspace Cleared',
      subtitle: 'Fresh Main Story initialized.',
      type: 'info',
    });
  }, [loadFromDB, pushToast]);

  const value: AppContextValue = {
    loading,
    mainStories,
    goals,
    milestones,
    quests,
    habits,
    habitLogs,
    journals,
    achievements,
    rewards,
    xpTransactions,
    settings,
    levelInfo,
    totalXp,
    toasts,
    dismissToast,
    saveMainStory,
    saveGoal,
    deleteGoal,
    saveMilestone,
    toggleMilestoneComplete,
    deleteMilestone,
    saveQuest,
    toggleQuestComplete,
    deleteQuest,
    saveHabit,
    toggleHabitLog,
    deleteHabit,
    saveJournal,
    deleteJournal,
    saveReward,
    claimReward,
    deleteReward,
    updateSettings,
    exportAllData,
    importAllData,
    resetToDemoData,
    wipeAllData,
  };

}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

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
  DailyGoldWallet,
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
import {
  buildSeedData,
  LEGACY_STORY_COVER_IMAGE,
  STORY_COVER_IMAGE,
} from '../db/seed';
import {
  calculateHabitStreak,
  calculateLevelInfo,
  calculateTotalXpFromTransactions,
  DIFFICULTY_META,
  getHabitDailyGold,
  getRewardGoldCost,
  getTodayString,
  isQuestCompletedOnDate,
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
  dailyGold: number;
  dailyGoldEarned: number;
  dailyGoldSpent: number;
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
  saveReward: (reward: CustomReward) => Promise<void>;
  claimReward: (rewardId: string) => Promise<void>;
  deleteReward: (rewardId: string) => Promise<void>;

  // Settings & Data Management
  updateSettings: (partial: Partial<UserSettings>) => Promise<void>;
  exportAllData: () => Promise<AppDatabaseExport>;
  importAllData: (data: AppDatabaseExport) => Promise<void>;
  resetToDemoData: () => Promise<void>;
  wipeAllData: () => Promise<void>;
}

const DEFAULT_SETTINGS: UserSettings = {
  id: 'default',
  playerName: 'Architect',
  playerTitle: 'System Initiator',
  soundEnabled: true,
  accentColor: 'cyan',
  showCompletedQuests: true,
  seeded: false,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [loading, setLoading] = useState(true);
  const [mainStories, setMainStories] = useState<MainStory[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [rewards, setRewards] = useState<CustomReward[]>([]);
  const [xpTransactions, setXpTransactions] = useState<XpTransaction[]>([]);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [dailyWallets, setDailyWallets] = useState<DailyGoldWallet[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Habits that still count toward daily difficulty (archived ones are retired)
  const activeHabits = useMemo(
    () => habits.filter((h) => !h.archived),
    [habits]
  );

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadFromDB = useCallback(async () => {
    setLoading(true);
    try {
      const settingsRows = await getAllFromStore('settings');
      if (settingsRows.length === 0) {
        const seed = buildSeedData();
        await importDatabase(seed);
      }

      const [
        storiesData,
        goalsData,
        milestonesData,
        questsData,
        habitsData,
        habitLogsData,
        journalsData,
        achievementsData,
        rewardsData,
        xpData,
        loadedSettings,
        loadedDailyWallets,
      ] = await Promise.all([
        getAllFromStore('mainStories'),
        getAllFromStore('goals'),
        getAllFromStore('milestones'),
        getAllFromStore('quests'),
        getAllFromStore('habits'),
        getAllFromStore('habitLogs'),
        getAllFromStore('journals'),
        getAllFromStore('achievements'),
        getAllFromStore('rewards'),
        getAllFromStore('xpTransactions'),
        getAllFromStore('settings'),
        getAllFromStore('dailyWallets'),
      ]);

      const normalizedStories = await Promise.all(
        storiesData.map(async (story) => {
          if (story.coverImage !== LEGACY_STORY_COVER_IMAGE) return story;
          const migrated = { ...story, coverImage: STORY_COVER_IMAGE };
          await putInStore('mainStories', migrated);
          return migrated;
        })
      );

      setMainStories(normalizedStories);
      setGoals(goalsData);
      setMilestones(milestonesData);
      setQuests(questsData);
      setHabits(habitsData);
      setHabitLogs(habitLogsData);
      setJournals(journalsData);
      setAchievements(achievementsData);
      setRewards(rewardsData);
      setXpTransactions(
        xpData.sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      );
      setSettings(loadedSettings[0] ?? { ...DEFAULT_SETTINGS, seeded: true });
      setDailyWallets(loadedDailyWallets);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromDB();
  }, [loadFromDB]);

  const totalXp = useMemo(
    () => calculateTotalXpFromTransactions(xpTransactions),
    [xpTransactions]
  );

  const levelInfo = useMemo(() => calculateLevelInfo(totalXp), [totalXp]);

  const today = getTodayString();

  const dailyGoldEarned = useMemo(() => {
    let total = 0;
    for (const quest of quests) {
      if (isQuestCompletedOnDate(quest, today)) {
        total += DIFFICULTY_META[quest.difficulty]?.gold ?? 0;
      }
    }
    for (const log of habitLogs) {
      if (log.date !== today || !log.completed) continue;
      const habit = activeHabits.find((h) => h.id === log.habitId);
      if (!habit) continue;
      total += getHabitDailyGold(habit, today);
    }
    return total;
  }, [quests, habitLogs, activeHabits, today]);

  const dailyGoldSpent = useMemo(
    () => dailyWallets.find((w) => w.date === today)?.spent ?? 0,
    [dailyWallets, today]
  );

  const dailyGold = Math.max(0, dailyGoldEarned - dailyGoldSpent);

  const recordXpTransaction = useCallback(
    async (
      tx: Omit<XpTransaction, 'id' | 'timestamp'>,
      currentTxs: XpTransaction[]
    ): Promise<XpTransaction[]> => {
      const prevLevel = calculateLevelInfo(
        calculateTotalXpFromTransactions(currentTxs)
      ).level;

      const newTx: XpTransaction = {
        ...tx,
        id: `xp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
      };
      await putInStore('xpTransactions', newTx);
      const updated = [newTx, ...currentTxs];
      setXpTransactions(updated);

      const newLevel = calculateLevelInfo(
        calculateTotalXpFromTransactions(updated)
      ).level;

      if (newLevel > prevLevel) {
        playSystemChime(settings.soundEnabled, 'levelup');
        confetti({
          particleCount: 70,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#38bdf8', '#818cf8', '#fbbf24'],
        });
        pushToast({
          title: `Level Up! Reached Level ${newLevel}`,
          subtitle: calculateLevelInfo(calculateTotalXpFromTransactions(updated))
            .rankTitle,
          type: 'levelup',
        });
      }

      return updated;
    },
    [pushToast, settings.soundEnabled]
  );

  // Evaluate achievements whenever key metrics change
  const evaluateAchievements = useCallback(
    async (
      nextQuests: Quest[],
      nextMilestones: Milestone[],
      nextHabits: Habit[],
      nextLogs: HabitLog[],
      nextJournals: JournalEntry[],
      nextTxs: XpTransaction[]
    ) => {
      const currentTotalXp = calculateTotalXpFromTransactions(nextTxs);
      const currentLevel = calculateLevelInfo(currentTotalXp).level;
      const completedQuestsCount = nextQuests.filter(
        (q) => q.status === 'Completed' || isQuestCompletedToday(q)
      ).length;
      const completedDailyCount = nextQuests.filter(
        (q) => q.horizon === 'Daily' && isQuestCompletedToday(q)
      ).length;
      const completedMilestonesCount = nextMilestones.filter(
        (m) => m.status === 'Completed'
      ).length;
      const maxStreak = nextHabits.reduce((max, h) => {
        const s = calculateHabitStreak(h, nextLogs);
        return Math.max(max, s.best, s.current);
      }, 0);

      let workingTxs = nextTxs;
      const updatedAchievements = [...achievements];
      let anyChanged = false;

      for (let i = 0; i < updatedAchievements.length; i++) {
        const ach = updatedAchievements[i];
        if (ach.unlockedAt) continue;

        let met = false;
        switch (ach.conditionType) {
          case 'total_xp':
            met = currentTotalXp >= ach.threshold;
            break;
          case 'level_reached':
            met = currentLevel >= ach.threshold;
            break;
          case 'quests_completed':
            met = completedQuestsCount >= ach.threshold;
            break;
          case 'daily_quests_completed':
            met = completedDailyCount >= ach.threshold;
            break;
          case 'milestones_completed':
            met = completedMilestonesCount >= ach.threshold;
            break;
          case 'habit_streak':
            met = maxStreak >= ach.threshold;
            break;
          case 'journals_written':
            met = nextJournals.length >= ach.threshold;
            break;
        }

        if (met) {
          anyChanged = true;
          const unlocked: Achievement = {
            ...ach,
            unlockedAt: new Date().toISOString(),
            xpAwarded: true,
          };
          updatedAchievements[i] = unlocked;
          await putInStore('achievements', unlocked);

          if (!ach.xpAwarded && ach.xpBonus > 0) {
            workingTxs = await recordXpTransaction(
              {
                sourceType: 'Achievement',
                sourceId: ach.id,
                description: `Unlocked Achievement: ${ach.title}`,
                amount: ach.xpBonus,
              },
              workingTxs
            );
          }

          pushToast({
            title: `Achievement Unlocked: ${ach.title}`,
            subtitle: `+${ach.xpBonus} XP Bonus`,
            type: 'achievement',
          });
        }
      }

      if (anyChanged) {
        setAchievements(updatedAchievements);
      }
    },
    [achievements, pushToast, recordXpTransaction]
  );

  // Main Story
  const saveMainStory = useCallback(async (story: MainStory) => {
    const updated = { ...story, updatedAt: new Date().toISOString() };
    await putInStore('mainStories', updated);
    setMainStories((prev) => {
      const exists = prev.some((s) => s.id === updated.id);
      return exists
        ? prev.map((s) => (s.id === updated.id ? updated : s))
        : [...prev, updated];
    });
  }, []);

  // Goals
  const saveGoal = useCallback(async (goal: Goal) => {
    await putInStore('goals', goal);
    setGoals((prev) => {
      const exists = prev.some((g) => g.id === goal.id);
      return exists
        ? prev.map((g) => (g.id === goal.id ? goal : g))
        : [...prev, goal];
    });
  }, []);

  const deleteGoal = useCallback(
    async (goalId: string) => {
      await deleteFromStore('goals', goalId);
      const childMilestones = milestones.filter((m) => m.goalId === goalId);
      for (const ms of childMilestones) {
        await deleteFromStore('milestones', ms.id);
      }
      setGoals((prev) => prev.filter((g) => g.id !== goalId));
      setMilestones((prev) => prev.filter((m) => m.goalId !== goalId));
    },
    [milestones]
  );

  // Milestones
  const saveMilestone = useCallback(async (milestone: Milestone) => {
    await putInStore('milestones', milestone);
    setMilestones((prev) => {
      const exists = prev.some((m) => m.id === milestone.id);
      return exists
        ? prev.map((m) => (m.id === milestone.id ? milestone : m))
        : [...prev, milestone];
    });
  }, []);

  const toggleMilestoneComplete = useCallback(
    async (milestoneId: string) => {
      const ms = milestones.find((m) => m.id === milestoneId);
      if (!ms) return;

      const completing = ms.status !== 'Completed';
      let nextXpAwarded = ms.xpAwarded;
      let nextTxs = xpTransactions;

      if (completing && !ms.xpAwarded) {
        nextXpAwarded = true;
        playSystemChime(settings.soundEnabled, 'complete');
        confetti({
          particleCount: 45,
          spread: 55,
          origin: { y: 0.7 },
          colors: ['#38bdf8', '#10b981'],
        });
        nextTxs = await recordXpTransaction(
          {
            sourceType: 'Milestone',
            sourceId: ms.id,
            description: `Completed Milestone: ${ms.title}`,
            amount: ms.xpReward,
          },
          xpTransactions
        );
        pushToast({
          title: `Milestone Achieved`,
          subtitle: `${ms.title} (+${ms.xpReward} XP)`,
          type: 'xp',
        });
      } else if (!completing && ms.xpAwarded) {
        nextXpAwarded = false;
        nextTxs = await recordXpTransaction(
          {
            sourceType: 'Milestone',
            sourceId: ms.id,
            description: `Reverted Milestone: ${ms.title}`,
            amount: -ms.xpReward,
          },
          xpTransactions
        );
      }

      const updated: Milestone = {
        ...ms,
        status: completing ? 'Completed' : 'In Progress',
        completedAt: completing ? new Date().toISOString() : undefined,
        xpAwarded: nextXpAwarded,
      };

      await putInStore('milestones', updated);
      const nextMilestones = milestones.map((m) =>
        m.id === milestoneId ? updated : m
      );
      setMilestones(nextMilestones);
      await evaluateAchievements(
        quests,
        nextMilestones,
        habits,
        habitLogs,
        journals,
        nextTxs
      );
    },
    [
      evaluateAchievements,
      habitLogs,
      habits,
      journals,
      milestones,
      pushToast,
      quests,
      recordXpTransaction,
      settings.soundEnabled,
      xpTransactions,
    ]
  );

  const deleteMilestone = useCallback(async (milestoneId: string) => {
    await deleteFromStore('milestones', milestoneId);
    setMilestones((prev) => prev.filter((m) => m.id !== milestoneId));
  }, []);

  // Quests
  const saveQuest = useCallback(async (quest: Quest) => {
    await putInStore('quests', quest);
    setQuests((prev) => {
      const exists = prev.some((q) => q.id === quest.id);
      return exists
        ? prev.map((q) => (q.id === quest.id ? quest : q))
        : [...prev, quest];
    });
  }, []);

  const toggleQuestComplete = useCallback(
    async (questId: string) => {
      const quest = quests.find((q) => q.id === questId);
      if (!quest) return;

      const today = getTodayString();
      const isDailyRecurring = quest.isRecurring && quest.horizon === 'Daily';
      const currentlyDone = isQuestCompletedToday(quest);
      const completing = !currentlyDone;

      let updated: Quest;
      let nextTxs = xpTransactions;

      const sourceType =
        quest.horizon === 'Daily'
          ? 'Daily'
          : quest.horizon === 'Side'
          ? 'SideQuest'
          : 'Quest';

      if (isDailyRecurring) {
        if (completing) {
          const alreadyRewardedToday = quest.lastCompletedDate === today;
          updated = {
            ...quest,
            status: 'Completed',
            lastCompletedDate: today,
            completedAt: new Date().toISOString(),
            xpAwarded: true,
          };
          if (!alreadyRewardedToday) {
            playSystemChime(settings.soundEnabled, 'complete');
            nextTxs = await recordXpTransaction(
              {
                sourceType,
                sourceId: quest.id,
                description: `Completed Daily Quest: ${quest.title}`,
                amount: quest.xpReward,
              },
              xpTransactions
            );
            pushToast({
              title: `+${quest.xpReward} XP`,
              subtitle: quest.title,
              type: 'xp',
            });
          }
        } else {
          updated = {
            ...quest,
            status: 'Active',
            lastCompletedDate: undefined,
            xpAwarded: false,
          };
          if (quest.lastCompletedDate === today) {
            nextTxs = await recordXpTransaction(
              {
                sourceType,
                sourceId: quest.id,
                description: `Unchecked Daily Quest: ${quest.title}`,
                amount: -quest.xpReward,
              },
              xpTransactions
            );
          }
        }
      } else {
        if (completing) {
          const shouldAward = !quest.xpAwarded;
          updated = {
            ...quest,
            status: 'Completed',
            completedAt: new Date().toISOString(),
            lastCompletedDate: today,
            xpAwarded: true,
          };
          if (shouldAward) {
            playSystemChime(settings.soundEnabled, 'complete');
            nextTxs = await recordXpTransaction(
              {
                sourceType,
                sourceId: quest.id,
                description: `Completed ${
                  quest.horizon === 'Side' ? 'Side Quest' : 'Quest'
                }: ${quest.title}`,
                amount: quest.xpReward,
              },
              xpTransactions
            );
            pushToast({
              title: `+${quest.xpReward} XP`,
              subtitle: quest.title,
              type: 'xp',
            });
          }
        } else {
          updated = {
            ...quest,
            status: 'Active',
            completedAt: undefined,
            lastCompletedDate: undefined,
            xpAwarded: false,
          };
          if (quest.xpAwarded) {
            nextTxs = await recordXpTransaction(
              {
                sourceType,
                sourceId: quest.id,
                description: `Reopened Quest: ${quest.title}`,
                amount: -quest.xpReward,
              },
              xpTransactions
            );
          }
        }
      }

      await putInStore('quests', updated);
      const nextQuests = quests.map((q) => (q.id === questId ? updated : q));
      setQuests(nextQuests);
      await evaluateAchievements(
        nextQuests,
        milestones,
        habits,
        habitLogs,
        journals,
        nextTxs
      );
    },
    [
      evaluateAchievements,
      habitLogs,
      habits,
      journals,
      milestones,
      pushToast,
      quests,
      recordXpTransaction,
      settings.soundEnabled,
      xpTransactions,
    ]
  );

  const deleteQuest = useCallback(async (questId: string) => {
    await deleteFromStore('quests', questId);
    setQuests((prev) => prev.filter((q) => q.id !== questId));
  }, []);

  // Habits
  const saveHabit = useCallback(async (habit: Habit) => {
    await putInStore('habits', habit);
    setHabits((prev) => {
      const exists = prev.some((h) => h.id === habit.id);
      return exists
        ? prev.map((h) => (h.id === habit.id ? habit : h))
        : [...prev, habit];
    });
  }, []);

  const toggleHabitLog = useCallback(
    async (habitId: string, dateStr?: string) => {
      const targetDate = dateStr ?? getTodayString();
      const habit = habits.find((h) => h.id === habitId);
      if (!habit) return;

      const existing = habitLogs.find(
        (l) => l.habitId === habitId && l.date === targetDate
      );

      let nextLogs: HabitLog[];
      let nextTxs = xpTransactions;

      if (existing && existing.completed) {
        const updatedLog: HabitLog = {
          ...existing,
          completed: false,
          xpAwarded: false,
        };
        await putInStore('habitLogs', updatedLog);
        nextLogs = habitLogs.map((l) =>
          l.id === existing.id ? updatedLog : l
        );
        if (existing.xpAwarded) {
          nextTxs = await recordXpTransaction(
            {
              sourceType: 'Habit',
              sourceId: habit.id,
              description: `Unchecked Habit (${targetDate}): ${habit.title}`,
              amount: -habit.xpPerCheckin,
            },
            xpTransactions
          );
        }
      } else {
        const newLog: HabitLog = existing
          ? { ...existing, completed: true, xpAwarded: true }
          : {
              id: `hlog-${habitId}-${targetDate}`,
              habitId,
              date: targetDate,
              completed: true,
              xpAwarded: true,
            };
        await putInStore('habitLogs', newLog);
        nextLogs = existing
          ? habitLogs.map((l) => (l.id === existing.id ? newLog : l))
          : [...habitLogs, newLog];

        if (!existing?.xpAwarded) {
          playSystemChime(settings.soundEnabled, 'complete');
          nextTxs = await recordXpTransaction(
            {
              sourceType: 'Habit',
              sourceId: habit.id,
              description: `Habit Check-in (${targetDate}): ${habit.title}`,
              amount: habit.xpPerCheckin,
            },
            xpTransactions
          );
          pushToast({
            title: `+${habit.xpPerCheckin} XP`,
            subtitle: `${habit.title} logged`,
            type: 'xp',
          });
        }
      }

      setHabitLogs(nextLogs);
      await evaluateAchievements(
        quests,
        milestones,
        habits,
        nextLogs,
        journals,
        nextTxs
      );
    },
    [
      evaluateAchievements,
      habitLogs,
      habits,
      journals,
      milestones,
      pushToast,
      quests,
      recordXpTransaction,
      settings.soundEnabled,
      xpTransactions,
    ]
  );

  const deleteHabit = useCallback(
    async (habitId: string) => {
      await deleteFromStore('habits', habitId);
      const related = habitLogs.filter((l) => l.habitId === habitId);
      for (const log of related) {
        await deleteFromStore('habitLogs', log.id);
      }
      setHabits((prev) => prev.filter((h) => h.id !== habitId));
      setHabitLogs((prev) => prev.filter((l) => l.habitId !== habitId));
    },
    [habitLogs]
  );

  // Journals
  const saveJournal = useCallback(
    async (entry: JournalEntry) => {
      const isNew = !journals.some((j) => j.id === entry.id);
      let toSave = entry;
      let nextTxs = xpTransactions;

      if (isNew && !entry.xpAwarded) {
        toSave = { ...entry, xpAwarded: true };
        playSystemChime(settings.soundEnabled, 'complete');
        nextTxs = await recordXpTransaction(
          {
            sourceType: 'Journal',
            sourceId: entry.id,
            description: `Journal Entry: ${entry.title}`,
            amount: 20,
          },
          xpTransactions
        );
        pushToast({
          title: `+20 XP`,
          subtitle: `Reflection saved: ${entry.title}`,
          type: 'xp',
        });
      }

      await putInStore('journals', toSave);
      const nextJournals = isNew
        ? [toSave, ...journals]
        : journals.map((j) => (j.id === toSave.id ? toSave : j));
      setJournals(nextJournals);
      await evaluateAchievements(
        quests,
        milestones,
        habits,
        habitLogs,
        nextJournals,
        nextTxs
      );
    },
    [
      evaluateAchievements,
      habitLogs,
      habits,
      journals,
      milestones,
      pushToast,
      quests,
      recordXpTransaction,
      settings.soundEnabled,
      xpTransactions,
    ]
  );

  const deleteJournal = useCallback(async (entryId: string) => {
    await deleteFromStore('journals', entryId);
    setJournals((prev) => prev.filter((j) => j.id !== entryId));
  }, []);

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

  const claimReward = useCallback(
    async (rewardId: string) => {
      const reward = rewards.find((r) => r.id === rewardId);
      if (!reward) return;

      const goldCost = getRewardGoldCost(reward);
      if (dailyGold < goldCost) {
        pushToast({
          title: 'Insufficient Gold',
          subtitle: `Need ${goldCost - dailyGold} more Gold today to claim.`,
          type: 'warning',
        });
        return;
      }

      if (goldCost > 0) {
        const existingWallet = dailyWallets.find((w) => w.date === today);
        const updatedWallet: DailyGoldWallet = {
          date: today,
          spent: (existingWallet?.spent ?? 0) + goldCost,
        };
        await putInStore('dailyWallets', updatedWallet);
        setDailyWallets((prev) =>
          existingWallet
            ? prev.map((w) => (w.date === today ? updatedWallet : w))
            : [...prev, updatedWallet]
        );
      }

      const updated: CustomReward = {
        ...reward,
        claimedCount: reward.claimedCount + 1,
        lastClaimedAt: new Date().toISOString(),
      };
      await putInStore('rewards', updated);
      setRewards((prev) =>
        prev.map((r) => (r.id === rewardId ? updated : r))
      );

      playSystemChime(settings.soundEnabled, 'levelup');
      pushToast({
        title: `Reward Claimed: ${reward.title}`,
        subtitle:
          goldCost > 0
            ? `Spent ${goldCost} Gold. Enjoy your earned reward!`
            : `Enjoy your earned reward!`,
        type: 'info',
      });
    },
    [
      pushToast,
      rewards,
      settings.soundEnabled,
      dailyGold,
      dailyWallets,
      today,
    ]
  );

  const deleteReward = useCallback(async (rewardId: string) => {
    await deleteFromStore('rewards', rewardId);
    setRewards((prev) => prev.filter((r) => r.id !== rewardId));
  }, []);

  // Settings & Data Management
  const updateSettings = useCallback(
    async (partial: Partial<UserSettings>) => {
      const updated = { ...settings, ...partial, id: 'default' as const };
      await putInStore('settings', updated);
      setSettings(updated);
    },
    [settings]
  );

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
    dailyGold,
    dailyGoldEarned,
    dailyGoldSpent,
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

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

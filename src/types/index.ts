export type GoalCategory =
  | 'Career'
  | 'Health'
  | 'Intellect'
  | 'Wealth'
  | 'Craft'
  | 'Mindset';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type GoalStatus = 'Active' | 'Paused' | 'Completed' | 'Archived';
export type MilestoneStatus = 'Pending' | 'In Progress' | 'Completed';

export type QuestHorizon = 'Quarterly' | 'Monthly' | 'Weekly' | 'Daily' | 'Side';
export type QuestDifficulty = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
export type RecurrenceRule = 'none' | 'daily' | 'weekdays' | 'weekly';

export type HabitSchedule = 'daily' | 'weekdays' | 'weekends' | 'custom';
export type JournalType = 'Daily' | 'Habit' | 'Weekly';

export interface MainStory {
  id: string;
  title: string;
  visionStatement: string;
  description: string;
  coverImage: string;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  mainStoryId: string;
  title: string;
  description: string;
  category: GoalCategory;
  priority: PriorityLevel;
  status: GoalStatus;
  targetDate: string;
  createdAt: string;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  description: string;
  completionCriteria: string;
  deadline: string;
  status: MilestoneStatus;
  completedAt?: string;
  xpReward: number;
  xpAwarded: boolean;
  createdAt: string;
}

export interface Quest {
  id: string;
  milestoneId?: string;
  parentQuestId?: string;
  title: string;
  description: string;
  horizon: QuestHorizon;
  difficulty: QuestDifficulty;
  xpReward: number;
  deadline: string;
  isRecurring: boolean;
  recurrenceRule: RecurrenceRule;
  status: 'Active' | 'Completed';
  completedAt?: string;
  lastCompletedDate?: string; // YYYY-MM-DD for daily recurring quests
  xpAwarded: boolean;
  tags: string[];
  createdAt: string;
}

export interface Habit {
  id: string;
  title: string;
  description: string;
  category: GoalCategory;
  schedule: HabitSchedule;
  customDays?: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat
  xpPerCheckin: number;
  archived: boolean;
  createdAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  note?: string;
  xpAwarded: boolean;
}

export interface JournalEntry {
  id: string;
  type: JournalType;
  title: string;
  content: string;
  mood: 1 | 2 | 3 | 4 | 5;
  linkedHabitId?: string;
  linkedGoalId?: string;
  wins: string[];
  lessons: string[];
  date: string; // YYYY-MM-DD
  createdAt: string;
  xpAwarded: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'Progression' | 'Quests' | 'Habits' | 'Consistency' | 'Mastery';
  icon: string;
  xpBonus: number;
  conditionType:
    | 'total_xp'
    | 'quests_completed'
    | 'daily_quests_completed'
    | 'habit_streak'
    | 'milestones_completed'
    | 'journals_written'
    | 'level_reached';
  threshold: number;
  unlockedAt?: string;
  xpAwarded: boolean;
}

export interface CustomReward {
  id: string;
  title: string;
  description: string;
  goldCost?: number; // Daily Gold required to claim
  difficultyCost?: number; // Legacy alias for older saved rewards
  claimedCount: number;
  lastClaimedAt?: string;
}

export interface DailyGoldWallet {
  date: string; // YYYY-MM-DD
  spent: number; // Gold spent on this date
}

export interface XpTransaction {
  id: string;
  sourceType:
    | 'Quest'
    | 'Daily'
    | 'SideQuest'
    | 'Milestone'
    | 'Habit'
    | 'Journal'
    | 'Achievement'
    | 'RewardClaim';
  sourceId: string;
  description: string;
  amount: number;
  timestamp: string;
}

export interface UserSettings {
  id: 'default';
  playerName: string;
  playerTitle: string;
  soundEnabled: boolean;
  accentColor: 'cyan' | 'blue' | 'violet';
  showCompletedQuests: boolean;
  seeded: boolean;
}

export interface AppDatabaseExport {
  version: number;
  exportedAt: string;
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
  dailyWallets?: DailyGoldWallet[];
}

export type PageRoute =
  | 'dashboard'
  | 'main-story'
  | 'goals'
  | 'quests'
  | 'habits'
  | 'journal'
  | 'progress'
  | 'settings';

import { openDB, DBSchema, IDBPDatabase, StoreNames } from 'idb';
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

interface BuildSteadyDB extends DBSchema {
  mainStories: { key: string; value: MainStory };
  goals: { key: string; value: Goal; indexes: { 'by-story': string } };
  milestones: { key: string; value: Milestone; indexes: { 'by-goal': string } };
  quests: { key: string; value: Quest; indexes: { 'by-milestone': string } };
  habits: { key: string; value: Habit };
  habitLogs: { key: string; value: HabitLog; indexes: { 'by-habit': string } };
  journals: { key: string; value: JournalEntry };
  achievements: { key: string; value: Achievement };
  rewards: { key: string; value: CustomReward };
  xpTransactions: { key: string; value: XpTransaction };
  settings: { key: string; value: UserSettings };
  dailyWallets: { key: string; value: DailyGoldWallet };
}

const DB_NAME = 'build-steady-db';
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase<BuildSteadyDB>> | null = null;

export function getDB(): Promise<IDBPDatabase<BuildSteadyDB>> {
  if (!dbPromise) {
    dbPromise = openDB<BuildSteadyDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('mainStories')) {
          db.createObjectStore('mainStories', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('goals')) {
          const store = db.createObjectStore('goals', { keyPath: 'id' });
          store.createIndex('by-story', 'mainStoryId');
        }
        if (!db.objectStoreNames.contains('milestones')) {
          const store = db.createObjectStore('milestones', { keyPath: 'id' });
          store.createIndex('by-goal', 'goalId');
        }
        if (!db.objectStoreNames.contains('quests')) {
          const store = db.createObjectStore('quests', { keyPath: 'id' });
          store.createIndex('by-milestone', 'milestoneId');
        }
        if (!db.objectStoreNames.contains('habits')) {
          db.createObjectStore('habits', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('habitLogs')) {
          const store = db.createObjectStore('habitLogs', { keyPath: 'id' });
          store.createIndex('by-habit', 'habitId');
        }
        if (!db.objectStoreNames.contains('journals')) {
          db.createObjectStore('journals', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('achievements')) {
          db.createObjectStore('achievements', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('rewards')) {
          db.createObjectStore('rewards', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('xpTransactions')) {
          db.createObjectStore('xpTransactions', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('dailyWallets')) {
          db.createObjectStore('dailyWallets', { keyPath: 'date' });
        }
      },
    });
  }
  return dbPromise;
}

export async function getAllFromStore<K extends StoreNames<BuildSteadyDB>>(
  storeName: K
): Promise<BuildSteadyDB[K]['value'][]> {
  const db = await getDB();
  return db.getAll(storeName);
}

export async function putInStore<K extends StoreNames<BuildSteadyDB>>(
  storeName: K,
  value: BuildSteadyDB[K]['value']
): Promise<void> {
  const db = await getDB();
  await db.put(storeName, value);
}

export async function deleteFromStore<K extends StoreNames<BuildSteadyDB>>(
  storeName: K,
  key: string
): Promise<void> {
  const db = await getDB();
  await db.delete(storeName, key);
}

export async function exportDatabase(): Promise<AppDatabaseExport> {
  const db = await getDB();
  const [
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
    settingsList,
    dailyWallets,
  ] = await Promise.all([
    db.getAll('mainStories'),
    db.getAll('goals'),
    db.getAll('milestones'),
    db.getAll('quests'),
    db.getAll('habits'),
    db.getAll('habitLogs'),
    db.getAll('journals'),
    db.getAll('achievements'),
    db.getAll('rewards'),
    db.getAll('xpTransactions'),
    db.getAll('settings'),
    db.getAll('dailyWallets'),
  ]);

  const settings: UserSettings = settingsList[0] ?? {
    id: 'default',
    playerName: 'Architect',
    playerTitle: 'System Initiator',
    soundEnabled: true,
    accentColor: 'cyan',
    showCompletedQuests: true,
    seeded: true,
  };

  return {
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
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
    dailyWallets,
  };
}

export async function clearAllStores(): Promise<void> {
  const db = await getDB();
  const storeNames: StoreNames<BuildSteadyDB>[] = [
    'mainStories',
    'goals',
    'milestones',
    'quests',
    'habits',
    'habitLogs',
    'journals',
    'achievements',
    'rewards',
    'xpTransactions',
    'settings',
    'dailyWallets',
  ];
  const tx = db.transaction(storeNames, 'readwrite');
  await Promise.all(storeNames.map((name) => tx.objectStore(name).clear()));
  await tx.done;
}

export async function importDatabase(data: AppDatabaseExport): Promise<void> {
  await clearAllStores();
  const db = await getDB();
  const storeNames: StoreNames<BuildSteadyDB>[] = [
    'mainStories',
    'goals',
    'milestones',
    'quests',
    'habits',
    'habitLogs',
    'journals',
    'achievements',
    'rewards',
    'xpTransactions',
    'settings',
    'dailyWallets',
  ];
  const tx = db.transaction(storeNames, 'readwrite');

  for (const item of data.mainStories ?? []) tx.objectStore('mainStories').put(item);
  for (const item of data.goals ?? []) tx.objectStore('goals').put(item);
  for (const item of data.milestones ?? []) tx.objectStore('milestones').put(item);
  for (const item of data.quests ?? []) tx.objectStore('quests').put(item);
  for (const item of data.habits ?? []) tx.objectStore('habits').put(item);
  for (const item of data.habitLogs ?? []) tx.objectStore('habitLogs').put(item);
  for (const item of data.journals ?? []) tx.objectStore('journals').put(item);
  for (const item of data.achievements ?? []) tx.objectStore('achievements').put(item);
  for (const item of data.rewards ?? []) tx.objectStore('rewards').put(item);
  for (const item of data.xpTransactions ?? []) tx.objectStore('xpTransactions').put(item);
  for (const item of data.dailyWallets ?? []) tx.objectStore('dailyWallets').put(item);
  if (data.settings) {
    tx.objectStore('settings').put({ ...data.settings, id: 'default', seeded: true });
  }

  await tx.done;
}

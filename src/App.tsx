import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { PageRoute } from './types';
import { Sidebar } from './components/layout/Sidebar';
import { ToastContainer } from './components/ui/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { MainStoryPage } from './pages/MainStoryPage';
import { GoalsPage } from './pages/GoalsPage';
import { QuestBoardPage } from './pages/QuestBoardPage';
import HabitsPage from './pages/HabitsPage';
import { JournalPage } from './pages/JournalPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';

const AppShell: React.FC = () => {
  const { loading } = useApp();
  const [activePage, setActivePage] = useState<PageRoute>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-titanium-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-systemCyan/20 border border-systemCyan/40 flex items-center justify-center animate-pulse-subtle">
            <span className="font-display font-bold text-systemCyan-light text-sm">
              BS
            </span>
          </div>
          <p className="text-xs font-mono text-titanium-400 tracking-wider uppercase">
            Initializing System...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-titanium-950 text-titanium-100 flex flex-col lg:flex-row">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="flex-1 min-w-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activePage === 'dashboard' && (
            <DashboardPage onNavigate={setActivePage} />
          )}
          {activePage === 'main-story' && (
            <MainStoryPage onNavigate={setActivePage} />
          )}
          {activePage === 'goals' && <GoalsPage />}
          {activePage === 'quests' && <QuestBoardPage />}
          {activePage === 'habits' && <HabitsPage />}
          {activePage === 'journal' && <JournalPage />}
          {activePage === 'progress' && <ProgressPage />}
          {activePage === 'settings' && <SettingsPage />}
        </div>
      </main>

      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;

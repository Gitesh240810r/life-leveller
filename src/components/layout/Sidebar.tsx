import React from 'react';
import {
  Activity,
  BookOpen,
  Compass,
  Flame,
  LayoutDashboard,
  Settings,
  Swords,
  Target,
  Menu,
  X,
} from 'lucide-react';
import { PageRoute } from '../../types';
import { useApp } from '../../context/AppContext';
import { ProgressBar } from '../ui/ProgressBar';

interface SidebarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'main-story', label: 'Main Story', icon: Compass },
  { id: 'goals', label: 'Goals', icon: Target },
  { id: 'quests', label: 'Quest Board', icon: Swords },
  { id: 'habits', label: 'Habits', icon: Flame },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onNavigate,
  mobileOpen,
  setMobileOpen,
}) => {
  const { settings, levelInfo } = useApp();

  const handleNav = (id: PageRoute) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const navContent = (
    <div className="flex flex-col h-full bg-titanium-950 border-r border-slateBorder w-64 select-none">
      {/* Brand Header */}
      <div className="px-5 py-5 border-b border-slateBorder flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-systemCyan to-systemBlue flex items-center justify-center shadow-glow-cyan">
            <span className="font-display font-bold text-white text-sm tracking-tighter">
              BS
            </span>
          </div>
          <div>
            <h1 className="font-display font-semibold text-titanium-50 text-sm tracking-tight leading-none">
              Build Steady
            </h1>
            <p className="text-[11px] text-titanium-500 mt-1 font-mono uppercase tracking-wider">
              Life OS · v1.0
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-titanium-400 hover:text-titanium-100"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Player Status Card */}
      <div className="p-4 border-b border-slateBorder">
        <div className="bg-titanium-900/90 border border-slateBorder rounded-xl p-3.5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-semibold text-titanium-100 truncate">
                {settings.playerName}
              </p>
              <p className="text-[11px] text-titanium-400 truncate">
                {levelInfo.rankTitle}
              </p>
            </div>
            <div className="px-2 py-0.5 rounded bg-systemCyan/15 border border-systemCyan/30 text-systemCyan-light font-mono text-xs font-semibold">
              {levelInfo.rank}-Rank
            </div>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-titanium-400 mb-1.5">
            <span>LVL {levelInfo.level}</span>
            <span>
              {levelInfo.currentLevelXp} / {levelInfo.xpForNextLevel} XP
            </span>
          </div>
          <ProgressBar
            value={levelInfo.currentLevelXp}
            max={levelInfo.xpForNextLevel}
            heightClass="h-1.5"
          />
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNav(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-systemCyan/15 text-systemCyan-light border border-systemCyan/30 shadow-glow-cyan'
                  : 'text-titanium-400 hover:text-titanium-100 hover:bg-titanium-900 border border-transparent'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-systemCyan-light' : 'text-titanium-500'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slateBorder">
        <div className="flex items-center justify-between text-[11px] text-titanium-500 font-mono">
          <span>TOTAL XP</span>
          <span className="text-titanium-200 font-semibold">
            {levelInfo.totalXp.toLocaleString()} XP
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-titanium-950/95 backdrop-blur-md border-b border-slateBorder">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg bg-titanium-900 border border-slateBorder text-titanium-200"
            aria-label="Open menu"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-display font-semibold text-sm text-titanium-50">
            Build Steady
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-titanium-300">
            LVL {levelInfo.level}
          </span>
          <span className="px-2 py-0.5 rounded bg-systemCyan/15 border border-systemCyan/30 text-systemCyan-light font-mono text-[11px] font-semibold">
            {levelInfo.rank}
          </span>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};

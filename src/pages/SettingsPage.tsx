import React, { useRef, useState } from 'react';
import {
  Download,
  RefreshCw,
  Trash2,
  Upload,
  User,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppDatabaseExport } from '../types';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    updateSettings,
    exportAllData,
    importAllData,
    resetToDemoData,
    wipeAllData,
  } = useApp();

  const [playerName, setPlayerName] = useState(settings.playerName);
  const [playerTitle, setPlayerTitle] = useState(settings.playerTitle);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings({
      playerName: playerName.trim() || 'Architect',
      playerTitle: playerTitle.trim() || 'System Initiator',
    });
    setStatusMsg('Profile settings saved to IndexedDB.');
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleExport = async () => {
    const data = await exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `build-steady-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup exported successfully.');
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as AppDatabaseExport;
      if (!parsed.mainStories || !parsed.quests) {
        throw new Error('Invalid backup format');
      }
      await importAllData(parsed);
      setStatusMsg('Backup imported and restored cleanly.');
    } catch {
      setStatusMsg('Failed to import: invalid JSON backup file.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
      setTimeout(() => setStatusMsg(null), 4000);
    }
  };

  return (
    <div className="space-y-6 page-enter max-w-3xl">
      <div>
        <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
          Settings & Data
        </h1>
        <p className="text-sm text-titanium-400 mt-0.5">
          Customize your profile, audio feedback, and manage local IndexedDB backups.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-systemCyan/15 border border-systemCyan/40 text-sm text-systemCyan-light">
          {statusMsg}
        </div>
      )}

      {/* Profile Settings */}
      <form onSubmit={handleSaveProfile} className="titanium-panel p-6 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <User className="w-4 h-4 text-systemCyan-light" />
          <h2 className="text-base font-semibold text-titanium-100">
            Player Identity
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Display Name
            </label>
            <input
              className="input-titanium"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Custom Title
            </label>
            <input
              className="input-titanium"
              value={playerTitle}
              onChange={(e) => setPlayerTitle(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slateBorder">
          <div className="flex items-center gap-3">
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-systemCyan-light" />
            ) : (
              <VolumeX className="w-4 h-4 text-titanium-500" />
            )}
            <div>
              <p className="text-sm font-medium text-titanium-200">
                System Audio Feedback
              </p>
              <p className="text-xs text-titanium-500">
                Subtle chimes on quest completion and level ups.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              updateSettings({ soundEnabled: !settings.soundEnabled })
            }
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono border transition-all duration-300 ease-smooth ${
              settings.soundEnabled
                ? 'bg-systemCyan/15 border-systemCyan/40 text-systemCyan-light'
                : 'bg-titanium-950 border-slateBorder text-titanium-400'
            }`}
          >
            {settings.soundEnabled ? 'ENABLED' : 'MUTED'}
          </button>
        </div>

        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-primary text-xs">
            Save Preferences
          </button>
        </div>
      </form>

      {/* Data Management */}
      <div className="titanium-panel p-6 space-y-4">
        <h2 className="text-base font-semibold text-titanium-100">
          IndexedDB Data Management
        </h2>
        <p className="text-xs text-titanium-400 leading-relaxed">
          All data is stored locally in your browser&apos;s IndexedDB. Export a
          JSON snapshot regularly to back up your progression or transfer across
          devices.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button onClick={handleExport} className="btn-secondary justify-start">
            <Download className="w-4 h-4 text-systemCyan-light" />
            Export JSON Backup
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary justify-start"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            Import JSON Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            onClick={resetToDemoData}
            className="btn-secondary justify-start"
          >
            <RefreshCw className="w-4 h-4 text-amber-400" />
            Restore Demo Dataset
          </button>

          <button
            onClick={wipeAllData}
            className="btn-secondary justify-start text-rose-400 hover:border-rose-500/40"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data (Fresh Start)
          </button>
        </div>
      </div>
    </div>
  );
};

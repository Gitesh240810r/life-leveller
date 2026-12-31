import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Gift,
  History,
  Lock,
  Plus,
  Trash2,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CustomReward } from '../types';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';

export const ProgressPage: React.FC = () => {
  const {
    levelInfo,
    totalXp,
    achievements,
    rewards,
    xpTransactions,
    quests,
    milestones,
    habits,
    habitLogs,
    journals,
    saveReward,
    claimReward,
    deleteReward,
  } = useApp();

  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [rTitle, setRTitle] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rCost, setRCost] = useState(250);

  const handleCreateReward = async (e: React.FormEvent) => {
    e.preventDefault();
    const reward: CustomReward = {
      id: `rew-${Date.now()}`,
      title: rTitle.trim(),
      description: rDesc.trim(),
      costXp: Number(rCost) || 200,
      claimedCount: 0,
    };
    await saveReward(reward);
    setRTitle('');
    setRDesc('');
    setRCost(250);
    setRewardModalOpen(false);
  };

  // Real calculated stats
  const completedQuestsCount = quests.filter(
    (q) => q.status === 'Completed'
  ).length;
  const completedMilestonesCount = milestones.filter(
    (m) => m.status === 'Completed'
  ).length;
  const totalHabitCheckins = habitLogs.filter((l) => l.completed).length;

  const unlockedCount = achievements.filter((a) => Boolean(a.unlockedAt)).length;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
          Progression & Rewards
        </h1>
        <p className="text-sm text-titanium-400 mt-0.5">
          Level trajectory, achievements, custom rewards, and immutable XP ledger.
        </p>
      </div>

      {/* Level & Core Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 titanium-panel p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-systemCyan-light mb-2">
                <Crown className="w-4 h-4" />
                <span>Player Progression</span>
              </div>
              <div className="flex items-baseline gap-3">
                <h2 className="text-4xl font-display font-bold text-titanium-50">
                  Level {levelInfo.level}
                </h2>
                <span className="text-base text-titanium-300 font-medium">
                  {levelInfo.rankTitle}
                </span>
              </div>
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-systemCyan/15 border border-systemCyan/30 text-systemCyan-light font-mono text-sm font-bold">
              {levelInfo.rank}-Rank
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <ProgressBar
              value={levelInfo.currentLevelXp}
              max={levelInfo.xpForNextLevel}
              label={`Level ${levelInfo.level} → Level ${levelInfo.level + 1}`}
              showLabel
              heightClass="h-3"
            />
            <div className="flex items-center justify-between text-xs font-mono text-titanium-400">
              <span>{levelInfo.currentLevelXp} XP in current level</span>
              <span>
                {levelInfo.xpForNextLevel - levelInfo.currentLevelXp} XP to next
                level
              </span>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="titanium-panel p-6 grid grid-cols-2 gap-4">
          <div className="p-3 rounded-xl bg-titanium-950 border border-slateBorder">
            <p className="text-[11px] font-mono text-titanium-500 uppercase">
              Total XP
            </p>
            <p className="text-xl font-display font-bold text-systemCyan-light mt-1">
              {totalXp.toLocaleString()}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-titanium-950 border border-slateBorder">
            <p className="text-[11px] font-mono text-titanium-500 uppercase">
              Quests Done
            </p>
            <p className="text-xl font-display font-bold text-titanium-50 mt-1">
              {completedQuestsCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-titanium-950 border border-slateBorder">
            <p className="text-[11px] font-mono text-titanium-500 uppercase">
              Milestones
            </p>
            <p className="text-xl font-display font-bold text-emerald-400 mt-1">
              {completedMilestonesCount}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-titanium-950 border border-slateBorder">
            <p className="text-[11px] font-mono text-titanium-500 uppercase">
              Check-ins
            </p>
            <p className="text-xl font-display font-bold text-amber-400 mt-1">
              {totalHabitCheckins}
            </p>
          </div>
        </div>
      </div>

      {/* Achievements */}
      <div className="titanium-panel p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-violet-400" />
            <h3 className="text-base font-semibold text-titanium-100">
              Achievements ({unlockedCount}/{achievements.length})
            </h3>
          </div>
          <span className="text-xs font-mono text-titanium-400">
            Auto-unlocked on criteria completion
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {achievements.map((ach) => {
            const unlocked = Boolean(ach.unlockedAt);
            return (
              <div
                key={ach.id}
                className={`p-4 rounded-xl border transition-all ${
                  unlocked
                    ? 'bg-violet-950/20 border-violet-500/40'
                    : 'bg-titanium-950/60 border-slateBorder opacity-70'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    {unlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
                    ) : (
                      <Lock className="w-4 h-4 text-titanium-500 shrink-0" />
                    )}
                    <span className="text-xs font-mono text-titanium-400">
                      {ach.category}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-systemCyan-light">
                    +{ach.xpBonus} XP
                  </span>
                </div>
                <h4 className="text-sm font-semibold text-titanium-100">
                  {ach.title}
                </h4>
                <p className="text-xs text-titanium-400 mt-1">
                  {ach.description}
                </p>
                {unlocked && ach.unlockedAt && (
                  <p className="text-[11px] font-mono text-violet-300 mt-2">
                    Unlocked {ach.unlockedAt.slice(0, 10)}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom Rewards & XP History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Custom Rewards */}
        <div className="titanium-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gift className="w-4 h-4 text-amber-400" />
              <h3 className="text-base font-semibold text-titanium-100">
                Custom Rewards
              </h3>
            </div>
            <button
              onClick={() => setRewardModalOpen(true)}
              className="btn-secondary text-xs py-1.5 px-3"
            >
              <Plus className="w-3.5 h-3.5" /> Add Reward
            </button>
          </div>

          <div className="space-y-3">
            {rewards.map((rew) => {
              const canClaim = totalXp >= rew.costXp;
              return (
                <div
                  key={rew.id}
                  className="p-4 rounded-xl bg-titanium-950/70 border border-slateBorder flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-titanium-100 truncate">
                        {rew.title}
                      </h4>
                      {rew.claimedCount > 0 && (
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-titanium-800 text-titanium-300">
                          Claimed ×{rew.claimedCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-titanium-400 mt-0.5">
                      {rew.description}
                    </p>
                    <p className="text-[11px] font-mono text-amber-400 mt-1">
                      Threshold: {rew.costXp} Total XP
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => claimReward(rew.id)}
                      disabled={!canClaim}
                      className="btn-primary text-xs py-1.5 px-3"
                    >
                      Claim
                    </button>
                    <button
                      onClick={() => deleteReward(rew.id)}
                      className="p-2 rounded-lg text-titanium-500 hover:text-rose-400 hover:bg-titanium-800"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* XP Ledger History */}
        <div className="titanium-panel p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-systemCyan-light" />
              <h3 className="text-base font-semibold text-titanium-100">
                XP Progression Ledger
              </h3>
            </div>
            <span className="text-xs font-mono text-titanium-500">
              {xpTransactions.length} entries
            </span>
          </div>

          <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
            {xpTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-titanium-950/60 border border-slateBorder/70 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Zap className="w-3 h-3 text-systemCyan-light shrink-0" />
                    <span className="font-medium text-titanium-200 truncate">
                      {tx.description}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-titanium-500 mt-0.5 ml-5">
                    {tx.sourceType} · {tx.timestamp.slice(0, 10)}
                  </p>
                </div>
                <span
                  className={`font-mono font-semibold shrink-0 ${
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

      {/* Reward Modal */}
      <Modal
        open={rewardModalOpen}
        onClose={() => setRewardModalOpen(false)}
        title="Create Custom Reward"
        subtitle="Define real-world rewards unlocked by reaching XP milestones."
      >
        <form onSubmit={handleCreateReward} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Reward Title
            </label>
            <input
              className="input-titanium"
              value={rTitle}
              onChange={(e) => setRTitle(e.target.value)}
              placeholder="e.g., Weekend Mountain Hike"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Description
            </label>
            <textarea
              className="input-titanium min-h-[70px]"
              value={rDesc}
              onChange={(e) => setRDesc(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              XP Threshold Required
            </label>
            <input
              type="number"
              min={50}
              step={50}
              className="input-titanium font-mono"
              value={rCost}
              onChange={(e) => setRCost(Number(e.target.value))}
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setRewardModalOpen(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Reward
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

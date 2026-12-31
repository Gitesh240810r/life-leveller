import React, { useState } from 'react';
import { Compass, Edit3, Target, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { MainStory, PageRoute } from '../types';
import {
  calculateGoalProgress,
  calculateMainStoryProgress,
  formatDaysRemaining,
} from '../utils/progression';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Modal } from '../components/ui/Modal';
import { STORY_COVER_IMAGE } from '../db/seed';

interface MainStoryPageProps {
  onNavigate: (page: PageRoute) => void;
}

export const MainStoryPage: React.FC<MainStoryPageProps> = ({ onNavigate }) => {
  const { mainStories, goals, milestones, quests, saveMainStory } = useApp();
  const story = mainStories[0];

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(story?.title ?? '');
  const [visionStatement, setVisionStatement] = useState(
    story?.visionStatement ?? ''
  );
  const [description, setDescription] = useState(story?.description ?? '');
  const [coverImage, setCoverImage] = useState(story?.coverImage ?? '');

  const openEdit = () => {
    if (!story) return;
    setTitle(story.title);
    setVisionStatement(story.visionStatement);
    setDescription(story.description);
    setCoverImage(story.coverImage);
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: MainStory = {
      id: story?.id ?? `story-${Date.now()}`,
      title: title.trim() || 'My Main Story',
      visionStatement: visionStatement.trim(),
      description: description.trim(),
      coverImage: coverImage.trim(),
      createdAt: story?.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await saveMainStory(updated);
    setEditing(false);
  };

  const storyProgress = story
    ? calculateMainStoryProgress(story.id, goals, milestones, quests)
    : 0;

  const connectedGoals = story
    ? goals.filter((g) => g.mainStoryId === story.id)
    : [];

  return (
    <div className="space-y-6 page-enter">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-titanium-50 tracking-tight">
            Main Story
          </h1>
          <p className="text-sm text-titanium-400 mt-0.5">
            Your overarching life vision anchoring every goal, milestone, and quest.
          </p>
        </div>
        <button onClick={openEdit} className="btn-secondary text-xs">
          <Edit3 className="w-3.5 h-3.5" />
          Edit Story
        </button>
      </div>

      {/* Main Story Banner */}
      <div className="titanium-panel overflow-hidden">
        <div className="relative h-52 sm:h-64 bg-titanium-900">
          <img
            src={story?.coverImage || STORY_COVER_IMAGE}
            alt={story?.title ?? 'Main Story cover'}
            className="w-full h-full object-cover object-[center_58%] opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-titanium-950 via-titanium-950/45 to-titanium-950/5" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-systemCyan-light mb-2 [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]">
              <Compass className="w-3.5 h-3.5" />
              <span>Overarching Narrative</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.85)]">
              {story?.title}
            </h2>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="border-l-2 border-systemCyan/60 pl-4">
            <p className="text-xs font-mono uppercase tracking-wider text-titanium-500 mb-1">
              Vision Statement
            </p>
            <p className="text-base text-titanium-100 font-medium leading-relaxed">
              {story?.visionStatement}
            </p>
          </div>

          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-titanium-500 mb-1.5">
              Long-Term Arc Description
            </p>
            <p className="text-sm text-titanium-300 leading-relaxed">
              {story?.description}
            </p>
          </div>

          <div className="pt-2">
            <ProgressBar
              value={storyProgress}
              label="Calculated Main Story Progression"
              showLabel
              heightClass="h-2.5"
            />
          </div>
        </div>
      </div>

      {/* Connected Goals */}
      <div className="titanium-panel p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-systemCyan-light" />
            <h3 className="text-base font-semibold text-titanium-100">
              Connected Goals ({connectedGoals.length})
            </h3>
          </div>
          <button
            onClick={() => onNavigate('goals')}
            className="btn-ghost text-xs text-systemCyan-light"
          >
            Open Goal Library <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {connectedGoals.length === 0 ? (
          <p className="text-sm text-titanium-500 py-8 text-center">
            No goals connected yet. Create one in the Goals page.
          </p>
        ) : (
          <div className="divide-y divide-slateBorder/60">
            {connectedGoals.map((goal) => {
              const progress = calculateGoalProgress(goal, milestones, quests);
              const goalMilestones = milestones.filter(
                (m) => m.goalId === goal.id
              );
              const completedMs = goalMilestones.filter(
                (m) => m.status === 'Completed'
              ).length;

              return (
                <div
                  key={goal.id}
                  onClick={() => onNavigate('goals')}
                  className="py-4 first:pt-0 last:pb-0 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-titanium-800/80 text-titanium-300">
                          {goal.category}
                        </span>
                        <h4 className="text-sm font-semibold text-titanium-100 truncate">
                          {goal.title}
                        </h4>
                      </div>
                      <p className="text-xs text-titanium-400 line-clamp-2">
                        {goal.description}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-titanium-400 shrink-0">
                      {formatDaysRemaining(goal.targetDate)}
                    </span>
                  </div>

                  <div className="space-y-1.5 mt-3">
                    <div className="flex items-center justify-between text-xs text-titanium-400">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        {completedMs}/{goalMilestones.length} Milestones
                      </span>
                      <span className="font-mono text-titanium-200 font-medium">
                        {progress}%
                      </span>
                    </div>
                    <ProgressBar value={progress} heightClass="h-1.5" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        open={editing}
        onClose={() => setEditing(false)}
        title="Edit Main Story"
        subtitle="Refine your overarching life vision and narrative."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Story Title
            </label>
            <input
              className="input-titanium"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Vision Statement
            </label>
            <textarea
              className="input-titanium min-h-[80px]"
              value={visionStatement}
              onChange={(e) => setVisionStatement(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Detailed Description
            </label>
            <textarea
              className="input-titanium min-h-[90px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-titanium-300 mb-1.5">
              Cover Image URL
            </label>
            <input
              className="input-titanium"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

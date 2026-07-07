import { BookOpen, RotateCcw, Sparkles, Trophy, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useJourney } from "../../shared/context/JourneyContext";

function ProfilePage() {
  const navigate = useNavigate();
  const { journey, resetJourney } = useJourney();

  const handleReset = () => {
    if (!window.confirm("Reset your current journey and remove all saved progress?")) {
      return;
    }

    resetJourney();
    navigate("/onboarding", { replace: true });
  };

  if (!journey) {
    return (
      <div className="px-4 py-8 text-center text-sm text-text-secondary">
        You have no active journey yet.
      </div>
    );
  }

  const totalTopics = journey.dayPlans.flatMap((day) => day.topics).length;
  const completedTopics = journey.dayPlans
    .flatMap((day) => day.topics)
    .filter((topic) => topic.completed).length;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-primary">
          <Sparkles className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold text-text-primary">
            Study Profile
          </h2>
        </div>
        <p className="text-sm text-text-secondary">
          {journey.subjects && journey.subjects.length > 0
            ? journey.subjects.map((subject) => subject.name).join(", ")
            : "Your journey"}{" "}
          | {journey.duration} day plan
        </p>
      </div>

      {journey.subjects && journey.subjects.length > 0 && (
        <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
          <div className="mb-3 flex items-center gap-2 text-primary">
            <BookOpen className="h-5 w-5" />
            <h3 className="font-semibold text-text-primary">Your Subjects</h3>
          </div>
          <div className="space-y-2">
            {journey.subjects.map((subject) => {
              const subjectTopics = journey.dayPlans
                .flatMap((day) => day.topics)
                .filter((topic) => topic.subjectId === subject.id);
              const completedSubjectTopics = subjectTopics.filter(
                (topic) => topic.completed
              ).length;

              return (
                <div
                  key={subject.id}
                  className="flex items-center justify-between rounded-lg bg-bg/50 px-3 py-2"
                >
                  <span className="text-sm font-medium text-text-primary">
                    {subject.name}
                  </span>
                  <span className="text-xs text-text-muted">
                    {completedSubjectTopics}/{subjectTopics.length}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid gap-3">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-primary">
            <Zap className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Total XP
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {journey.totalXP}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-amber-500">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Current Streak
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {journey.streak} days
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-secondary">
            <Trophy className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Longest Streak
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {journey.longestStreak} days
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-1 flex items-center gap-2 text-success">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Completed Topics
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {completedTopics}/{totalTopics}
          </div>
        </div>
      </div>

      <button
        className="btn btn-outline flex items-center justify-center gap-2"
        onClick={handleReset}
      >
        <RotateCcw className="h-4 w-4" />
        Reset Journey
      </button>
    </div>
  );
}

export default ProfilePage;

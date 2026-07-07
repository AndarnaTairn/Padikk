import {
  Activity,
  BookOpen,
  Flame,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";

import { useJourney } from "../../shared/context/JourneyContext";

function ProgressPage() {
  const { journey } = useJourney();

  if (!journey) {
    return (
      <div className="px-4 py-8 text-center text-sm text-text-secondary">
        Create a journey to see your progress analytics.
      </div>
    );
  }

  const totalTopics = journey.dayPlans.flatMap((day) => day.topics).length;
  const completedTopics = journey.dayPlans
    .flatMap((day) => day.topics)
    .filter((topic) => topic.completed).length;
  const completedDays = journey.dayPlans.filter((day) => day.completed).length;
  const progressPercent =
    totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0;
  const moduleTitles = new Map(
    journey.subjects.flatMap((subject) =>
      subject.modules.map((module) => [module.id, module.title] as const)
    )
  );

  const moduleProgress = Object.entries(
    journey.dayPlans.flatMap((day) => day.topics).reduce<
      Record<string, { title: string; completed: number; total: number }>
    >((acc, topic) => {
      if (!acc[topic.moduleId]) {
        acc[topic.moduleId] = {
          title: moduleTitles.get(topic.moduleId) || topic.moduleId,
          completed: 0,
          total: 0,
        };
      }
      acc[topic.moduleId].total += 1;
      if (topic.completed) {
        acc[topic.moduleId].completed += 1;
      }
      return acc;
    }, {})
  ).map(([moduleId, values]) => ({
    id: moduleId,
    ...values,
  }));

  const nextTopic = journey.dayPlans
    .flatMap((day) => day.topics)
    .find((topic) => !topic.completed);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-primary">
          <TrendingUp className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold text-text-primary">
            Progress Overview
          </h2>
        </div>
        <p className="text-sm text-text-secondary">
          You are building momentum. Keep the chain going and the syllabus will
          feel lighter every day.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-primary">
            <Zap className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              XP
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {journey.totalXP}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-amber-500">
            <Flame className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Streak
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {journey.streak}d
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-success">
            <BookOpen className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Topics
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {completedTopics}/{totalTopics}
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-2 text-secondary">
            <Activity className="h-4 w-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Days
            </span>
          </div>
          <div className="font-display text-2xl font-bold text-text-primary">
            {completedDays}/{journey.dayPlans.length}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="font-display font-semibold text-text-primary">
            Overall completion
          </span>
          <span className="text-sm font-semibold text-primary">
            {progressPercent}%
          </span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-secondary"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-primary">
          <Sparkles className="h-4 w-4" />
          <span className="font-display font-semibold text-text-primary">
            Next best step
          </span>
        </div>
        <p className="text-sm text-text-secondary">
          {nextTopic
            ? `Continue with "${nextTopic.title}" to keep the streak alive.`
            : "Everything is complete. Take a moment to celebrate your win."}
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
        <div className="mb-3 font-display font-semibold text-text-primary">
          Module momentum
        </div>
        <div className="flex flex-col gap-3">
          {moduleProgress.map((module) => {
            const percent =
              module.total > 0
                ? Math.round((module.completed / module.total) * 100)
                : 0;
            return (
              <div key={module.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="font-medium text-text-primary">
                    {module.title}
                  </span>
                  <span className="text-text-muted">
                    {module.completed}/{module.total}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ProgressPage;

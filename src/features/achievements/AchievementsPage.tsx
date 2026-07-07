import { Award, BookOpen, Flame, ShieldAlert, Sparkles, Trophy, Zap } from "lucide-react";

import { useJourney } from "../../shared/context/JourneyContext";
import { BADGE_LIST } from "../../shared/constants/badges";
 

const iconMap = {
  BookOpen,
  Flame,
  Zap,
  Award,
  ShieldAlert,
  Trophy,
};

function AchievementsPage() {
  const { journey } = useJourney();

  if (!journey) {
    return (
      <div className="px-4 py-8 text-center">
        <p className="text-sm text-text-secondary">Start a journey to unlock your first badge.</p>
      </div>
    );
  }

  const unlockedBadges = new Set(journey.unlockedBadges);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4 px-4 py-6">
      <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-primary">
          <Sparkles className="h-5 w-5" />
          <h2 className="font-display text-lg font-bold text-text-primary">Achievement Gallery</h2>
        </div>
        <p className="text-sm text-text-secondary">
          Every streak, module, and completed topic helps you grow your badge collection.
        </p>
      </div>

      <div className="grid gap-3">
        {BADGE_LIST.map((badge) => {
          const Icon = iconMap[badge.icon as keyof typeof iconMap] ?? Award;
          const earned = unlockedBadges.has(badge.id);

          return (
            <div
              key={badge.id}
              className={`rounded-2xl border p-4 shadow-sm ${
                earned
                  ? "border-success/40 bg-success-light/20"
                  : "border-border bg-surface"
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`rounded-2xl p-2 ${earned ? "bg-success text-white" : "bg-bg text-text-muted"}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-semibold text-text-primary">{badge.title}</h3>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${earned ? "bg-success text-white" : "bg-bg text-text-muted"}`}>
                      {earned ? "Unlocked" : "Locked"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-text-secondary">{badge.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AchievementsPage;
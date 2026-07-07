import { Link, useLocation } from "react-router-dom";
import { BarChart2, Map, Trophy, User } from "lucide-react";

import { navigationItems } from "./navigationItems";

const iconMap = {
  Map,
  Trophy,
  BarChart2,
  User,
};

function BottomNavigation() {
  const location = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-center justify-between px-3 py-2">
        {navigationItems.map((item) => {
          const Icon = iconMap[item.iconName as keyof typeof iconMap] ?? Map;
          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : location.pathname.startsWith(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-1 flex-col items-center justify-center rounded-xl px-2 py-2 text-[11px] font-semibold transition-all ${
                isActive
                  ? "bg-primary-light text-primary"
                  : "text-text-muted hover:bg-bg hover:text-text-secondary"
              }`}
            >
              <Icon className="mb-1 h-4 w-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export default BottomNavigation;
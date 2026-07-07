export interface NavigationItem {
  label: string;
  path: string;
  iconName: string; // Lucide icon identifier
}

export const navigationItems: NavigationItem[] = [
  {
    label: "Journey",
    path: "/",
    iconName: "Map",
  },
  {
    label: "Achievements",
    path: "/achievements",
    iconName: "Trophy",
  },
  {
    label: "Progress",
    path: "/progress",
    iconName: "BarChart2",
  },
  {
    label: "Profile",
    path: "/profile",
    iconName: "User",
  },
];

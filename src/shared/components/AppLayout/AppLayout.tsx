import { Outlet } from "react-router-dom";
import TopBar from "../TopBar/TopBar";
import BottomNavigation from "../BottomNavigation/BottomNavigation";

function AppLayout() {
  return (
    <div className="min-h-screen bg-bg">
      <TopBar />

      <main className="pb-24">
        <Outlet />
      </main>

      <BottomNavigation />
    </div>
  );
}

export default AppLayout;
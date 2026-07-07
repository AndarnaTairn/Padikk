import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "./shared/components/AppLayout/AppLayout";
import { JourneyProvider } from "./shared/context/JourneyContext";

import JourneyPage from "./features/journey/JourneyPage";
import AchievementsPage from "./features/achievements/AchievementsPage";
import ProgressPage from "./features/progress/ProgressPage";
import ProfilePage from "./features/profile/ProfilePage";
import OnboardingPage from "./features/onboarding/OnboardingPage";
import ParserDebugPage from "./features/debug/ParserDebugPage";

function App() {
  return (
    <JourneyProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<JourneyPage />} />

            <Route
              path="/achievements"
              element={<AchievementsPage />}
            />

            <Route
              path="/progress"
              element={<ProgressPage />}
            />

            <Route
              path="/profile"
              element={<ProfilePage />}
            />
          </Route>

          <Route
            path="/onboarding"
            element={<OnboardingPage />}
          />

          {/* Developer debug tool — no app nav bar */}
          <Route
            path="/debug/parser"
            element={<ParserDebugPage />}
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </BrowserRouter>
    </JourneyProvider>
  );
}

export default App;
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AccountPage, RequireAccount } from './Account';
import { AdminDashboard } from '../features/admin/AdminDashboard';
import { AdminPage } from '../features/admin/AdminPage';
import { Home, Library, LessonPage } from "../features/lessons/LessonPage";
import {
  DemoPage,
  DemoReplay,
  QuizPage,
  ResultsPage,
} from "../features/quiz/QuizPage";
import { ReviewPage } from "../features/review/ReviewPage";
import { TechnicalViewerPage } from "../features/technical/TechnicalViewerPage";
import { TechnicalFacialViewerPage } from "../features/technical/TechnicalFacialViewerPage";
import { SignAnimationPreviewPage } from "../features/technical/SignAnimationPreviewPage";
import { AnimeHome, AnimePractice } from '../features/anime/AnimePage';
import { AboutPage, LearnerProfile, PracticeHub, ProgressPage, SettingsPage } from '../features/learner/LearnerPages';
export function AppRoutes({ anime = false }: { anime?: boolean } = {}) {
  const location = useLocation();
  const demo = new URLSearchParams(location.search).get('demo') === '1';
  const reviewQuery = new URLSearchParams(location.search);
  reviewQuery.set('review', '1');
  const guard = (view: React.ReactNode) => demo ? view : <RequireAccount>{view}</RequireAccount>;
  return (
    <Routes>
      <Route path="/login" element={<AccountPage key="login" registering={false}/>}/>
      <Route path="/register" element={<AccountPage key="register" registering/>}/>
      <Route path="/admin" element={<RequireAccount admin><AdminDashboard/></RequireAccount>}/>
      <Route path="/admin/catalog" element={<RequireAccount admin><AdminPage/></RequireAccount>}/>
      <Route path="/" element={anime ? <Navigate to="/phieu-luu" replace /> : <Home />} />
      <Route path="/hoc-tap" element={<Home />} />
      <Route path="/phieu-luu" element={<AnimeHome />} />
      <Route path="/phieu-luu/luyen-cung-linh" element={<AnimePractice />} />
      <Route path="/anime" element={<Navigate to="/phieu-luu" replace />} />
      <Route path="/anime/practice" element={<Navigate to="/phieu-luu/luyen-cung-linh" replace />} />
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="/learn" element={<Navigate to="/lessons" replace />} />
      <Route path="/practice" element={<PracticeHub />} />
      <Route path="/practice/session" element={<Navigate to={`/quiz${location.search}`} replace />} />
      <Route path="/practice/result" element={<Navigate to={`/results${location.search}`} state={location.state} replace />} />
      <Route path="/review/session" element={<Navigate to={`/quiz?${reviewQuery}`} replace />} />
      <Route path="/progress" element={<ProgressPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/profiles" element={<LearnerProfile />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/lessons" element={<Library />} />
      <Route path="/lessons/:id" element={<RequireAccount><LessonPage anime={anime} /></RequireAccount>} />
      <Route path="/quiz" element={guard(<QuizPage key={location.search} />)} />
      <Route path="/results" element={guard(<ResultsPage />)} />
      <Route path="/review" element={guard(<ReviewPage />)} />
      <Route path="/demo" element={<DemoPage />} />
      <Route path="/demo/:id" element={<DemoReplay />} />
      <Route path="/technical-viewer" element={<TechnicalViewerPage />} />
      <Route
        path="/technical-facial-viewer"
        element={<TechnicalFacialViewerPage />}
      />
      <Route
        path="/technical-sign-preview"
        element={<SignAnimationPreviewPage />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

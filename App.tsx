import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AdminDashboard from './pages/AdminDashboard';
import LeaderboardPage from './pages/LeaderboardPage';
import BroadcastHistoryPage from './pages/BroadcastHistoryPage';
import ProfilePage from './pages/ProfilePage';
import QuizzesPage from './pages/QuizzesPage';
import GamesPage from './pages/GamesPage';
import WasteSortingGame from './games/WasteSortingGame';
import EcoQuizSprintGame from './games/EcoQuizSprintGame';
import ForestGuardianGame from './games/ForestGuardianGame';
import EcoStrikeGame from './games/EcoStrikeGame';
import Layout from './components/Layout';
import { UserRole } from './types';

const PrivateRoute: React.FC<{ children: React.ReactNode; roles: UserRole[] }> = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center h-screen">Loading...</div>;
  }

  if (!user || !roles.includes(user.role)) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
};

const DashboardRedirect: React.FC = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" />;

    switch (user.role) {
        case UserRole.Admin:
            return <Navigate to="/admin-dashboard" />;
        case UserRole.Teacher:
            return <Navigate to="/teacher-dashboard" />;
        default:
            return <Navigate to="/student-dashboard" />;
    }
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            
            <Route path="/dashboard" element={<PrivateRoute roles={[UserRole.Student, UserRole.Teacher, UserRole.Admin]}><DashboardRedirect /></PrivateRoute>} />

            <Route path="/student-dashboard" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <StudentDashboard />
              </PrivateRoute>
            }/>
            <Route path="/teacher-dashboard" element={
              <PrivateRoute roles={[UserRole.Teacher]}>
                <TeacherDashboard />
              </PrivateRoute>
            }/>
            <Route path="/admin-dashboard" element={
              <PrivateRoute roles={[UserRole.Admin]}>
                <AdminDashboard />
              </PrivateRoute>
            }/>
            <Route path="/leaderboard" element={
              <PrivateRoute roles={[UserRole.Student, UserRole.Teacher, UserRole.Admin]}>
                <LeaderboardPage />
              </PrivateRoute>
            }/>
            <Route path="/broadcast-history" element={
              <PrivateRoute roles={[UserRole.Student, UserRole.Teacher, UserRole.Admin]}>
                <BroadcastHistoryPage />
              </PrivateRoute>
            }/>
            <Route path="/profile" element={
              <PrivateRoute roles={[UserRole.Student, UserRole.Teacher, UserRole.Admin]}>
                <ProfilePage />
              </PrivateRoute>
            }/>
            <Route path="/quizzes" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <QuizzesPage />
              </PrivateRoute>
            }/>
            <Route path="/games" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <GamesPage />
              </PrivateRoute>
            }/>
            <Route path="/games/waste-sorting" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <WasteSortingGame />
              </PrivateRoute>
            }/>
             <Route path="/games/eco-quiz-sprint" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <EcoQuizSprintGame />
              </PrivateRoute>
            }/>
             <Route path="/games/forest-guardian" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <ForestGuardianGame />
              </PrivateRoute>
            }/>
            <Route path="/games/eco-strike" element={
              <PrivateRoute roles={[UserRole.Student]}>
                <EcoStrikeGame />
              </PrivateRoute>
            }/>
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </HashRouter>
    </AuthProvider>
  );
};

export default App;
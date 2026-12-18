import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NutritionProvider } from './context/NutritionContext';
import { NotificationProvider } from './context/NotificationContext';
import AppShell from './components/layout/AppShell';
import { PageLoader } from './components/ui';

// Cada vista se carga bajo demanda: la landing no descarga los gráficos del panel.
const LandingPage = lazy(() => import('./pages/LandingPage/index'));
const Login = lazy(() => import('./pages/Login/index'));
const Register = lazy(() => import('./pages/Register/index'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword/index'));
const ResetPassword = lazy(() => import('./pages/ResetPassword/index'));
const Dashboard = lazy(() => import('./pages/Dashboard/index'));
const MealRegister = lazy(() => import('./pages/MealRegister/index'));
const MealPlan = lazy(() => import('./pages/MealPlan/index'));
const AiAssistant = lazy(() => import('./pages/AiAssistant/index'));
const Profile = lazy(() => import('./pages/Profile/index'));
const Statistics = lazy(() => import('./pages/Statistics/index'));
const SettingsPage = lazy(() => import('./pages/Settings/index'));
const RecipesPage = lazy(() => import('./pages/Recipes/index'));
const AdminPanel = lazy(() => import('./pages/Admin/index'));
const NotFound = lazy(() => import('./pages/NotFound/index'));

function ProtectedRoute({ children }) {
  const { token, loading } = useAuth();
  if (loading) return <PageLoader label="Verificando tu sesión…" />;
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

function PublicRoute({ children }) {
  const { token } = useAuth();
  if (token) return <Navigate to="/dashboard" replace />;
  return children;
}

function App() {
  return (
    <Router>
      <NotificationProvider>
        <AuthProvider>
          <NutritionProvider>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/meals" element={<MealRegister />} />
                  <Route path="/plans" element={<MealPlan />} />
                  <Route path="/chat" element={<AiAssistant />} />
                  <Route path="/stats" element={<Statistics />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/recipes" element={<RecipesPage />} />
                  <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
                </Route>

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </NutritionProvider>
        </AuthProvider>
      </NotificationProvider>
    </Router>
  );
}

export default App;

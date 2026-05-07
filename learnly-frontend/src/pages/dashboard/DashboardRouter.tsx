import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { StudentDashboard } from './StudentDashboard';
import { TeacherDashboard } from './TeacherDashboard';
import { ParentDashboard } from './ParentDashboard';

// ─────────────────────────────────────
// DASHBOARD ROUTER — auto-routes by role
// ─────────────────────────────────────
export function DashboardRouter() {
  const { user } = useAuthStore();

  if (!user) return <Navigate to="/login" replace />;

  if (user.role === 'teacher') return <TeacherDashboard />;
  if (user.role === 'parent') return <ParentDashboard />;
  return <StudentDashboard />;
}

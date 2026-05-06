import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { AdminPanel } from './components/admin/AdminPanel';
import { ThemeProvider } from './components/ThemeProvider';
import { apiClient } from './api/client';

export type UserRole = 'admin' | 'hr' | 'mentor' | 'employee';

export interface CurrentUser {
  user_id: number;
  username: string;
  role: UserRole;
  employee_id?: number;
  employee?: Employee | null;
}

export interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  hire_date?: string;
  department_id?: number;
  position_id?: number;
  mentor_id?: number;
}

export interface EmployeeTask {
  employee_id: number;
  task_id: number;
  status: 'pending' | 'in_progress' | 'completed';
  due_date?: string;
  completed_at?: string;
  comment?: string;
  task?: {
    task_id: number;
    title: string;
    description?: string;
    mandatory: boolean;
    category_id?: number;
  };
}

export interface Course {
  course_id: number;
  title: string;
  description?: string;
  topics: CourseTopic[];
}

export interface CourseTopic {
  topic_id: number;
  course_id: number;
  title: string;
  markdown_content?: string;
  order_index: number;
  videos: TopicVideo[];
}

export interface TopicVideo {
  video_id: number;
  topic_id: number;
  title: string;
  video_url: string;
}

export type CourseStatus = 'assigned' | 'in_progress' | 'completed';

export interface CourseWithProgress {
  course_id: number;
  title: string;
  description?: string;
  status: CourseStatus;
  total_topics: number;
  completed_topics: number;
  progress_percent: number;
}

export interface TopicVideoDetail {
  video_id: number;
  title: string;
  video_url: string;
}

export interface TopicWithProgress {
  topic_id: number;
  course_id: number;
  title: string;
  markdown_content?: string;
  order_index: number;
  videos: TopicVideoDetail[];
  completed: boolean;
}

export interface CourseDetail extends CourseWithProgress {
  topics: TopicWithProgress[];
}

export interface OnboardingPlan {
  plan_id: number;
  name: string;
  description?: string;
  duration_days: number;
  position_id?: number | null;
  department_id?: number | null;
  plan_tasks: PlanTask[];
}

export interface PlanTask {
  plan_task_id: number;
  plan_id: number;
  task_id: number;
  order_index: number;
  days_offset: number;
  mandatory: boolean;
}

export interface EmployeeDocument {
  employee_id: number;
  document_id: number;
  status: 'pending' | 'signed';
  signed_at?: string;
  comment?: string;
  document?: {
    document_id: number;
    name: string;
    type?: string;
    file_path?: string;
    version: number;
  };
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('current_user');
    if (savedUser && localStorage.getItem('auth_token')) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch { /* ignore */ }
    }
    setLoading(false);
  }, []);

  const handleLogin = async (username: string, password: string) => {
    const data = await apiClient.post<{
      access_token: string;
      token_type: string;
      role: string;
      user_id: number;
    }>('/api/auth/login', { username, password });

    apiClient.setToken(data.access_token);

    const me = await apiClient.get<CurrentUser>('/api/auth/me');
    setCurrentUser(me);
    localStorage.setItem('current_user', JSON.stringify(me));
  };

  const handleLogout = () => {
    apiClient.setToken(null);
    setCurrentUser(null);
    localStorage.removeItem('current_user');
  };

  if (loading) {
    return (
      <ThemeProvider>
        <div className="size-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      {!currentUser ? (
        <LoginScreen onLogin={handleLogin} />
      ) : currentUser.role === 'employee' && currentUser.employee ? (
        <DashboardScreen
          employee={currentUser.employee}
          onLogout={handleLogout}
        />
      ) : currentUser.role === 'employee' && !currentUser.employee ? (
        <div className="size-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
          <div className="text-center max-w-md px-6">
            <div className="w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M12 3a9 9 0 100 18A9 9 0 0012 3z" />
              </svg>
            </div>
            <h2 className="text-lg text-slate-800 dark:text-white mb-2">Аккаунт не привязан</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
              Ваш аккаунт не привязан к профилю сотрудника. Обратитесь к HR-менеджеру или администратору.
            </p>
            <button
              onClick={handleLogout}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
            >
              Выйти
            </button>
          </div>
        </div>
      ) : (
        <AdminPanel
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      )}
    </ThemeProvider>
  );
}

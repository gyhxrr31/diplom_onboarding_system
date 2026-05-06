import { useState } from 'react';
import { motion } from 'motion/react';
import {
  LayoutDashboard,
  Users,
  UserCog,
  CheckSquare,
  FileText,
  BookOpen,
  LogOut,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Building2,
} from 'lucide-react';
import { CurrentUser } from '../../App';
import { ThemeToggle } from '../ThemeToggle';
import { OverviewPage } from './OverviewPage';
import { EmployeesPage } from './EmployeesPage';
import { UsersPage } from './UsersPage';
import { TasksLibraryPage } from './TasksLibraryPage';
import { DocumentsLibraryPage } from './DocumentsLibraryPage';
import { CoursesPage } from './CoursesPage';
import { OnboardingPlansPage } from './OnboardingPlansPage';
import { DepartmentsPage } from './DepartmentsPage';

type AdminPage =
  | 'overview'
  | 'employees'
  | 'users'
  | 'tasks'
  | 'documents'
  | 'courses'
  | 'plans'
  | 'departments';

interface AdminPanelProps {
  currentUser: CurrentUser;
  onLogout: () => void;
}

const navItems = [
  { id: 'overview' as AdminPage, label: 'Обзор', icon: LayoutDashboard },
  { id: 'employees' as AdminPage, label: 'Сотрудники', icon: Users },
  { id: 'users' as AdminPage, label: 'Пользователи', icon: UserCog },
  { id: 'departments' as AdminPage, label: 'Отделы и должности', icon: Building2 },
  { id: 'tasks' as AdminPage, label: 'Задачи онбординга', icon: CheckSquare },
  { id: 'documents' as AdminPage, label: 'Документы', icon: FileText },
  { id: 'courses' as AdminPage, label: 'Курсы', icon: BookOpen },
  { id: 'plans' as AdminPage, label: 'Планы адаптации', icon: ClipboardList },
];

export function AdminPanel({ currentUser, onLogout }: AdminPanelProps) {
  const [activePage, setActivePage] = useState<AdminPage>('overview');
  const [collapsed, setCollapsed] = useState(false);

  const roleLabel =
    currentUser.role === 'admin' ? 'Администратор' :
    currentUser.role === 'hr' ? 'HR-менеджер' :
    currentUser.role === 'mentor' ? 'Ментор' : 'Сотрудник';

  return (
    <div className="size-full flex bg-slate-100 dark:bg-slate-900">
      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 64 : 240 }}
        transition={{ duration: 0.2 }}
        className="flex-shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col overflow-hidden"
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-200 dark:border-slate-700">
          {!collapsed && (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-medium text-slate-800 dark:text-white truncate">
                Онбординг
              </span>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center mx-auto">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              title={collapsed ? item.label : undefined}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-left ${
                activePage === item.id
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <span className="text-sm truncate">{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-700 space-y-2">
          {!collapsed && (
            <div className="px-3 py-2">
              <p className="text-xs font-medium text-slate-800 dark:text-white truncate">
                {currentUser.username}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{roleLabel}</p>
            </div>
          )}
          <button
            onClick={onLogout}
            title={collapsed ? 'Выйти' : undefined}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="text-sm">Выйти</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              {collapsed ? (
                <ChevronRight className="w-5 h-5" />
              ) : (
                <ChevronLeft className="w-5 h-5" />
              )}
            </button>
            <h2 className="text-slate-800 dark:text-white">
              {navItems.find((n) => n.id === activePage)?.label}
            </h2>
          </div>
          <ThemeToggle />
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {activePage === 'overview' && <OverviewPage />}
          {activePage === 'employees' && <EmployeesPage />}
          {activePage === 'users' && <UsersPage />}
          {activePage === 'departments' && <DepartmentsPage />}
          {activePage === 'tasks' && <TasksLibraryPage />}
          {activePage === 'documents' && <DocumentsLibraryPage />}
          {activePage === 'courses' && <CoursesPage />}
          {activePage === 'plans' && <OnboardingPlansPage />}
        </main>
      </div>
    </div>
  );
}

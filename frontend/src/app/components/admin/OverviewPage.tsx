import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Users, CheckSquare, FileText, BookOpen, TrendingUp } from 'lucide-react';
import { apiClient } from '../../api/client';

interface Stats {
  totalEmployees: number;
  totalTasks: number;
  totalDocuments: number;
  totalCourses: number;
}

interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  hire_date?: string;
  department_id?: number;
}

export function OverviewPage() {
  const [stats, setStats] = useState<Stats>({
    totalEmployees: 0,
    totalTasks: 0,
    totalDocuments: 0,
    totalCourses: 0,
  });
  const [recentEmployees, setRecentEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const [employees, tasks, documents, courses] = await Promise.allSettled([
        apiClient.get<Employee[]>('/api/employees/'),
        apiClient.get<unknown[]>('/api/onboarding-tasks/'),
        apiClient.get<unknown[]>('/api/documents/'),
        apiClient.get<unknown[]>('/api/courses/'),
      ]);

      const empList =
        employees.status === 'fulfilled' ? (employees.value as Employee[]) : [];

      setStats({
        totalEmployees: empList.length,
        totalTasks:
          tasks.status === 'fulfilled' ? (tasks.value as unknown[]).length : 0,
        totalDocuments:
          documents.status === 'fulfilled' ? (documents.value as unknown[]).length : 0,
        totalCourses:
          courses.status === 'fulfilled' ? (courses.value as unknown[]).length : 0,
      });

      const sorted = [...empList]
        .sort((a, b) => {
          if (!a.hire_date) return 1;
          if (!b.hire_date) return -1;
          return new Date(b.hire_date).getTime() - new Date(a.hire_date).getTime();
        })
        .slice(0, 5);
      setRecentEmployees(sorted);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      label: 'Сотрудников',
      value: stats.totalEmployees,
      icon: Users,
      color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    },
    {
      label: 'Задач в системе',
      value: stats.totalTasks,
      icon: CheckSquare,
      color: 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400',
    },
    {
      label: 'Документов',
      value: stats.totalDocuments,
      icon: FileText,
      color: 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    },
    {
      label: 'Курсов',
      value: stats.totalCourses,
      icon: BookOpen,
      color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5"
          >
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${card.color}`}>
              <card.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-semibold text-slate-800 dark:text-white">{card.value}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{card.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
      >
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-slate-800 dark:text-white">Последние сотрудники</h3>
        </div>
        {recentEmployees.length === 0 ? (
          <p className="text-slate-500 dark:text-slate-400 text-sm py-4 text-center">
            Нет сотрудников в системе
          </p>
        ) : (
          <div className="space-y-3">
            {recentEmployees.map((emp) => (
              <div
                key={emp.employee_id}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {emp.first_name[0]}{emp.last_name[0]}
                  </div>
                  <div>
                    <p className="text-sm text-slate-800 dark:text-white">
                      {emp.first_name} {emp.last_name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{emp.email}</p>
                  </div>
                </div>
                {emp.hire_date && (
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {new Date(emp.hire_date).toLocaleDateString('ru-RU')}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

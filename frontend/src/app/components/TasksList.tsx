import { motion } from 'motion/react';
import { CheckCircle2, Circle, Clock, AlertCircle } from 'lucide-react';
import { EmployeeTask } from '../App';

interface TasksListProps {
  tasks: EmployeeTask[];
  onUpdateStatus: (taskId: number, status: 'pending' | 'in_progress' | 'completed') => void;
}

export function TasksList({ tasks, onUpdateStatus }: TasksListProps) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-12">
        <Circle className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <p className="text-slate-500 dark:text-slate-400">Нет доступных задач</p>
      </div>
    );
  }

  const isOverdue = (task: EmployeeTask) =>
    task.status !== 'completed' &&
    task.due_date != null &&
    new Date(task.due_date) < new Date(new Date().toDateString());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800';
      case 'in_progress': return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800';
      default: return 'text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-5 h-5" />;
      case 'in_progress': return <Clock className="w-5 h-5" />;
      default: return <Circle className="w-5 h-5" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Выполнено';
      case 'in_progress': return 'В работе';
      default: return 'Ожидает';
    }
  };

  const sorted = [...tasks].sort((a, b) => {
    if (a.status === 'completed' && b.status !== 'completed') return 1;
    if (a.status !== 'completed' && b.status === 'completed') return -1;
    const aOver = isOverdue(a), bOver = isOverdue(b);
    if (aOver && !bOver) return -1;
    if (!aOver && bOver) return 1;
    if (a.status === 'in_progress' && b.status !== 'in_progress') return -1;
    if (a.status !== 'in_progress' && b.status === 'in_progress') return 1;
    return 0;
  });

  return (
    <div className="space-y-4">
      {sorted.map((task, index) => (
        <motion.div
          key={task.task_id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className={`border bg-white dark:bg-slate-800/50 rounded-lg p-4 hover:shadow-md dark:hover:shadow-slate-900/50 transition-shadow ${
            isOverdue(task)
              ? 'border-red-300 dark:border-red-700'
              : 'border-slate-200 dark:border-slate-700'
          }`}
        >
          <div className="flex items-start gap-4">
            {task.status === 'completed' ? (
              <div className={`mt-1 p-2 rounded-lg border ${getStatusColor(task.status)}`}>
                {getStatusIcon(task.status)}
              </div>
            ) : (
              <button
                onClick={() => {
                  const newStatus = task.status === 'pending' ? 'in_progress' : 'completed';
                  onUpdateStatus(task.task_id, newStatus);
                }}
                title={task.status === 'pending' ? 'Взять в работу' : 'Отметить выполненной'}
                className={`mt-1 p-2 rounded-lg border transition-all hover:scale-110 ${getStatusColor(task.status)}`}
              >
                {getStatusIcon(task.status)}
              </button>
            )}

            <div className="flex-1">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="text-slate-800 dark:text-white mb-1">
                    {task.task?.title || 'Задача'}
                    {task.task?.mandatory && (
                      <span className="ml-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 px-2 py-1 rounded">
                        Обязательно
                      </span>
                    )}
                  </h3>
                  {task.task?.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400">{task.task.description}</p>
                  )}
                </div>
                <span className={`text-xs px-3 py-1 rounded-full border ${getStatusColor(task.status)}`}>
                  {getStatusText(task.status)}
                </span>
              </div>

              {task.due_date && (
                <div className={`flex items-center gap-2 text-sm ${
                  isOverdue(task) ? 'text-red-500 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
                }`}>
                  <AlertCircle className="w-4 h-4" />
                  Срок: {new Date(task.due_date).toLocaleDateString('ru-RU')}
                  {isOverdue(task) && (
                    <span className="text-xs bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">
                      Просрочено
                    </span>
                  )}
                </div>
              )}

              {task.comment && (
                <div className="mt-2 text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-700/50 rounded-lg px-3 py-2 border-l-2 border-slate-300 dark:border-slate-600 italic">
                  {task.comment}
                </div>
              )}
              {task.completed_at && (
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400 mt-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Завершено: {new Date(task.completed_at).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

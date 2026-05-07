import { useState, useEffect } from 'react';
import { Plus, Trash2, Play, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';
import { OnboardingPlan } from '../../App';

interface OnboardingTask {
  task_id: number;
  title: string;
  mandatory: boolean;
}

interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
}

interface PlanTaskForm {
  task_id: number;
  days_offset: number;
  order_index: number;
  mandatory: boolean;
}

export function OnboardingPlansPage() {
  const [plans, setPlans] = useState<OnboardingPlan[]>([]);
  const [tasks, setTasks] = useState<OnboardingTask[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<number | null>(null);
  const [applyState, setApplyState] = useState<{ planId: number; employeeId: string } | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    duration_days: 90,
    position_id: '',
    department_id: '',
    tasks: [] as PlanTaskForm[],
  });

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [p, t, e] = await Promise.allSettled([
        apiClient.get<OnboardingPlan[]>('/api/onboarding-plans/'),
        apiClient.get<OnboardingTask[]>('/api/onboarding-tasks/'),
        apiClient.get<Employee[]>('/api/employees/'),
      ]);
      setPlans(p.status === 'fulfilled' ? p.value : []);
      setTasks(t.status === 'fulfilled' ? t.value : []);
      setEmployees(e.status === 'fulfilled' ? e.value : []);
    } finally {
      setLoading(false);
    }
  };

  const addTaskToForm = () => {
    if (tasks.length === 0) return;
    const firstUnused = tasks.find((t) => !form.tasks.some((ft) => ft.task_id === t.task_id));
    if (!firstUnused) return;
    setForm((f) => ({
      ...f,
      tasks: [
        ...f.tasks,
        { task_id: firstUnused.task_id, days_offset: 0, order_index: f.tasks.length, mandatory: true },
      ],
    }));
  };

  const removeTaskFromForm = (idx: number) => {
    setForm((f) => ({ ...f, tasks: f.tasks.filter((_, i) => i !== idx) }));
  };

  const updateFormTask = (idx: number, field: keyof PlanTaskForm, value: unknown) => {
    setForm((f) => ({
      ...f,
      tasks: f.tasks.map((t, i) => (i === idx ? { ...t, [field]: value } : t)),
    }));
  };

  const handleCreate = async () => {
    if (!form.name.trim()) { toast.error('Введите название плана'); return; }
    try {
      await apiClient.post('/api/onboarding-plans/', {
        name: form.name,
        description: form.description || null,
        duration_days: form.duration_days,
        position_id: form.position_id ? Number(form.position_id) : null,
        department_id: form.department_id ? Number(form.department_id) : null,
        tasks: form.tasks,
      });
      setForm({ name: '', description: '', duration_days: 90, position_id: '', department_id: '', tasks: [] });
      setShowForm(false);
      await loadAll();
      toast.success('План создан');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleDelete = async (planId: number) => {
    setPlans((prev) => prev.filter((p) => p.plan_id !== planId));
    try {
      await apiClient.delete(`/api/onboarding-plans/${planId}`);
      toast.success('План удалён');
    } catch (err) {
      await loadAll();
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleApply = async (planId: number, employeeId: string) => {
    if (!employeeId) { toast.error('Выберите сотрудника'); return; }
    try {
      const result = await apiClient.post<{ assigned_tasks: number }>(
        `/api/onboarding-plans/${planId}/apply/${employeeId}`,
        {}
      );
      toast.success(`Назначено задач: ${result.assigned_tasks}`);
      setApplyState(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const taskTitle = (taskId: number) =>
    tasks.find((t) => t.task_id === taskId)?.title ?? `Задача #${taskId}`;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-slate-800 dark:text-white">Адаптационные планы</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Новый план
        </button>
      </div>

      {/* Create form */}
      {showForm && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 space-y-4">
          <h3 className="text-slate-800 dark:text-white text-sm font-medium">Создать план</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Название *</label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Например: План для Backend разработчика"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Длительность (дней)</label>
              <input
                type="number"
                value={form.duration_days}
                onChange={(e) => setForm((f) => ({ ...f, duration_days: Number(e.target.value) }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Описание</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={2}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
            />
          </div>

          {/* Tasks */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-slate-500 dark:text-slate-400">Задачи плана</label>
              <button
                onClick={addTaskToForm}
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                + Добавить задачу
              </button>
            </div>
            <div className="space-y-2">
              {form.tasks.map((ft, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                  <select
                    value={ft.task_id}
                    onChange={(e) => updateFormTask(idx, 'task_id', Number(e.target.value))}
                    className="flex-1 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  >
                    {tasks.map((t) => (
                      <option key={t.task_id} value={t.task_id}>{t.title}</option>
                    ))}
                  </select>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-400">+</span>
                    <input
                      type="number"
                      value={ft.days_offset}
                      onChange={(e) => updateFormTask(idx, 'days_offset', Number(e.target.value))}
                      className="w-16 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                      placeholder="дней"
                      title="Дней с даты найма до дедлайна"
                    />
                    <span className="text-xs text-slate-400">дн</span>
                  </div>
                  <button onClick={() => removeTaskFromForm(idx)} className="text-slate-400 hover:text-red-500">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
              {form.tasks.length === 0 && (
                <p className="text-xs text-slate-400 text-center py-2">Нет задач в плане</p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={handleCreate}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
            >
              Создать
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-sm transition-colors"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Plans list */}
      <div className="space-y-3">
        {plans.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-12 text-center">
            <p className="text-slate-500 dark:text-slate-400 text-sm">Нет адаптационных планов</p>
          </div>
        ) : (
          plans.map((plan) => (
            <div
              key={plan.plan_id}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"
            >
              <div className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-white">{plan.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {plan.duration_days} дней · {plan.plan_tasks.length} задач
                    {plan.description && ` · ${plan.description}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {/* Apply plan */}
                  {applyState?.planId === plan.plan_id ? (
                    <div className="flex items-center gap-2">
                      <select
                        value={applyState.employeeId}
                        onChange={(e) => setApplyState({ planId: plan.plan_id, employeeId: e.target.value })}
                        className="px-2 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                      >
                        <option value="">Выберите сотрудника</option>
                        {employees.map((emp) => (
                          <option key={emp.employee_id} value={emp.employee_id}>
                            {emp.first_name} {emp.last_name}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleApply(plan.plan_id, applyState.employeeId)}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs transition-colors"
                      >
                        Применить
                      </button>
                      <button
                        onClick={() => setApplyState(null)}
                        className="text-xs text-slate-400 hover:text-slate-600 px-2"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setApplyState({ planId: plan.plan_id, employeeId: '' })}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 rounded-lg transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Применить план
                    </button>
                  )}
                  <button
                    onClick={() => setExpandedPlan(expandedPlan === plan.plan_id ? null : plan.plan_id)}
                    className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    {expandedPlan === plan.plan_id ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    onClick={() => setConfirmModal({ title: `Удалить план «${plan.name}»?`, onConfirm: () => handleDelete(plan.plan_id) })}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {expandedPlan === plan.plan_id && plan.plan_tasks.length > 0 && (
                <div className="border-t border-slate-100 dark:border-slate-700 px-4 pb-4 pt-3">
                  <p className="text-xs text-slate-400 mb-2">Задачи плана</p>
                  <div className="space-y-1.5">
                    {plan.plan_tasks
                      .sort((a, b) => a.order_index - b.order_index)
                      .map((pt) => (
                        <div
                          key={pt.plan_task_id}
                          className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400"
                        >
                          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 flex-shrink-0">
                            {pt.order_index + 1}
                          </span>
                          <span className="flex-1">{taskTitle(pt.task_id)}</span>
                          <span className="text-slate-400">+{pt.days_offset} дн</span>
                          {pt.mandatory && (
                            <span className="text-red-500 text-xs">обяз</span>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
      <ConfirmModal
        open={!!confirmModal}
        title={confirmModal?.title ?? ''}
        confirmLabel="Удалить"
        onConfirm={() => { confirmModal?.onConfirm(); setConfirmModal(null); }}
        onCancel={() => setConfirmModal(null)}
      />
    </div>
  );
}

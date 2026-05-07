import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Pencil, Trash2, CheckSquare, Tag, ChevronDown, ChevronRight, X, Check } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';

interface Category {
  category_id: number;
  name: string;
}

interface TaskRow {
  task_id: number;
  title: string;
  description?: string;
  mandatory: boolean;
  category_id?: number;
}

type FormMode = 'create' | 'edit' | null;

export function TasksLibraryPage() {
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [editTask, setEditTask] = useState<TaskRow | null>(null);
  const [form, setForm] = useState({ title: '', description: '', mandatory: false, category_id: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);
  const [catExpanded, setCatExpanded] = useState(true);
  const [catFormMode, setCatFormMode] = useState<FormMode>(null);
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [catForm, setCatForm] = useState({ name: '' });
  const [catSaving, setCatSaving] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ts, cats] = await Promise.allSettled([
        apiClient.get<TaskRow[]>('/api/onboarding-tasks/'),
        apiClient.get<Category[]>('/api/task-categories/'),
      ]);
      setTasks(ts.status === 'fulfilled' ? ts.value : []);
      setCategories(cats.status === 'fulfilled' ? cats.value : []);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditTask(null);
    setForm({ title: '', description: '', mandatory: false, category_id: '' });
    setError('');
    setFormMode('create');
  };

  const openEdit = (t: TaskRow) => {
    setEditTask(t);
    setForm({
      title: t.title,
      description: t.description ?? '',
      mandatory: t.mandatory,
      category_id: t.category_id?.toString() ?? '',
    });
    setError('');
    setFormMode('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || null,
        mandatory: form.mandatory,
        category_id: form.category_id ? Number(form.category_id) : null,
      };
      if (formMode === 'create') {
        await apiClient.post('/api/onboarding-tasks/', payload);
      } else if (editTask) {
        await apiClient.put(`/api/onboarding-tasks/${editTask.task_id}`, payload);
      }
      setFormMode(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (taskId: number) => {
    setTasks((prev) => prev.filter((t) => t.task_id !== taskId));
    try {
      await apiClient.delete(`/api/onboarding-tasks/${taskId}`);
      toast.success('Задача удалена');
    } catch (err) {
      await loadAll();
      toast.error(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const openCreateCat = () => {
    setEditCat(null);
    setCatForm({ name: '' });
    setCatFormMode('create');
  };

  const openEditCat = (c: Category) => {
    setEditCat(c);
    setCatForm({ name: c.name });
    setCatFormMode('edit');
  };

  const handleSaveCat = async (e: React.FormEvent) => {
    e.preventDefault();
    setCatSaving(true);
    try {
      if (catFormMode === 'create') {
        await apiClient.post('/api/task-categories/', { name: catForm.name });
      } else if (editCat) {
        await apiClient.put(`/api/task-categories/${editCat.category_id}`, { name: catForm.name });
      }
      setCatFormMode(null);
      await loadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setCatSaving(false);
    }
  };

  const handleDeleteCat = async (id: number) => {
    setCategories((prev) => prev.filter((c) => c.category_id !== id));
    try {
      await apiClient.delete(`/api/task-categories/${id}`);
      toast.success('Категория удалена');
    } catch (err) {
      await loadAll();
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const categoryName = (id?: number) =>
    id ? categories.find((c) => c.category_id === id)?.name : undefined;

  return (
    <div className="space-y-4">
      {/* Categories collapsible */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
        <button
          onClick={() => setCatExpanded(!catExpanded)}
          className="w-full flex items-center justify-between px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <Tag className="w-4 h-4 text-slate-500 dark:text-slate-400" />
            <span className="text-sm text-slate-700 dark:text-slate-300">Категории задач</span>
            <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full">
              {categories.length}
            </span>
          </div>
          {catExpanded
            ? <ChevronDown className="w-4 h-4 text-slate-400" />
            : <ChevronRight className="w-4 h-4 text-slate-400" />
          }
        </button>

        {catExpanded && (
          <div className="border-t border-slate-200 dark:border-slate-700 px-5 py-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <div
                  key={c.category_id}
                  className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 dark:bg-slate-700 rounded-full"
                >
                  {catFormMode === 'edit' && editCat?.category_id === c.category_id ? (
                    <form onSubmit={handleSaveCat} className="flex items-center gap-1">
                      <input
                        autoFocus
                        value={catForm.name}
                        onChange={(e) => setCatForm({ name: e.target.value })}
                        className="text-xs bg-white dark:bg-slate-600 border border-indigo-300 rounded px-2 py-0.5 text-slate-800 dark:text-white w-28 focus:outline-none"
                      />
                      <button type="submit" disabled={catSaving} className="text-green-600 hover:text-green-700">
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button type="button" onClick={() => setCatFormMode(null)} className="text-slate-400 hover:text-slate-600">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="text-xs text-slate-700 dark:text-slate-300">{c.name}</span>
                      <button onClick={() => openEditCat(c)} className="text-slate-400 hover:text-indigo-500">
                        <Pencil className="w-3 h-3" />
                      </button>
                      <button onClick={() => setConfirmModal({ title: `Удалить категорию «${c.name}»?`, onConfirm: () => handleDeleteCat(c.category_id) })} className="text-slate-400 hover:text-red-500">
                        <X className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>

            {catFormMode === 'create' ? (
              <form onSubmit={handleSaveCat} className="flex items-center gap-2">
                <input
                  autoFocus
                  required
                  value={catForm.name}
                  onChange={(e) => setCatForm({ name: e.target.value })}
                  placeholder="Название категории"
                  className="text-sm px-3 py-1.5 rounded-lg border border-indigo-300 bg-white dark:bg-slate-700 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button type="submit" disabled={catSaving} className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs transition-colors">
                  <Check className="w-3.5 h-3.5" />
                  {catSaving ? 'Сохранение...' : 'Добавить'}
                </button>
                <button type="button" onClick={() => setCatFormMode(null)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <button
                onClick={openCreateCat}
                className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Добавить категорию
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Новая задача
        </button>
      </div>

      {formMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
        >
          <h3 className="text-slate-800 dark:text-white mb-4">
            {formMode === 'create' ? 'Новая задача' : 'Редактировать задачу'}
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Название *</label>
              <input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
                placeholder="Ознакомиться с корпоративной политикой"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Описание</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className={inputCls}
                placeholder="Подробное описание задачи..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Категория</label>
                <select
                  value={form.category_id}
                  onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                  className={inputCls}
                >
                  <option value="">— Без категории —</option>
                  {categories.map((c) => (
                    <option key={c.category_id} value={c.category_id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-end pb-1">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.mandatory}
                    onChange={(e) => setForm({ ...form, mandatory: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">Обязательная задача</span>
                </label>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setFormMode(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors text-sm"
              >
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
          {tasks.length === 0 ? (
            <div className="text-center py-16">
              <CheckSquare className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">Нет задач в библиотеке</p>
            </div>
          ) : (
            tasks.map((task, i) => (
              <motion.div
                key={task.task_id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-start gap-4 p-5 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
              >
                <div
                  className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    task.mandatory
                      ? 'bg-red-50 dark:bg-red-900/20'
                      : 'bg-indigo-50 dark:bg-indigo-900/20'
                  }`}
                >
                  <CheckSquare
                    className={`w-4 h-4 ${task.mandatory ? 'text-red-500' : 'text-indigo-500'}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-slate-800 dark:text-white">{task.title}</p>
                    {task.mandatory && (
                      <span className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-0.5 rounded-full">
                        Обязательно
                      </span>
                    )}
                    {categoryName(task.category_id) && (
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                        <Tag className="w-3 h-3" />
                        {categoryName(task.category_id)}
                      </span>
                    )}
                  </div>
                  {task.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {task.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEdit(task)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setConfirmModal({ title: `Удалить задачу «${task.title}»?`, onConfirm: () => handleDelete(task.task_id) })}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}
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

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

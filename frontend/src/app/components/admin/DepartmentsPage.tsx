import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Pencil, Trash2, Building2, Briefcase, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';

interface Department {
  department_id: number;
  name: string;
  description?: string;
}

interface Position {
  position_id: number;
  name: string;
  description?: string;
}

function SimpleList<T extends { name: string; description?: string }>({
  title,
  icon: Icon,
  items,
  idKey,
  apiBase,
  emptyLabel,
  onDelete,
  onReload,
}: {
  title: string;
  icon: React.ElementType;
  items: T[];
  idKey: keyof T;
  apiBase: string;
  emptyLabel: string;
  onDelete: (id: unknown) => void;
  onReload: () => void | Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<T | null>(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ title: string; id: unknown } | null>(null);

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: '', description: '' });
    setError('');
    setShowForm(true);
  };

  const openEdit = (item: T) => {
    setEditItem(item);
    setForm({ name: item.name, description: item.description ?? '' });
    setError('');
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload = { name: form.name, description: form.description || null };
      if (editItem) {
        await apiClient.put(`${apiBase}/${editItem[idKey]}`, payload);
      } else {
        await apiClient.post(`${apiBase}/`, payload);
      }
      setShowForm(false);
      await onReload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirmed = async (id: unknown) => {
    onDelete(id);
    setConfirmModal(null);
    try {
      await apiClient.delete(`${apiBase}/${id}`);
      toast.success('Запись удалена');
    } catch (err) {
      await onReload();
      toast.error(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-50 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
            <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <h3 className="text-sm text-slate-800 dark:text-white">{title}</h3>
          <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-full">
            {items.length}
          </span>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-xs"
        >
          <Plus className="w-3.5 h-3.5" />
          Добавить
        </button>
      </div>

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-5 py-4 border-b border-indigo-100 dark:border-indigo-800 bg-indigo-50/40 dark:bg-indigo-900/10"
        >
          <form onSubmit={handleSave} className="space-y-3">
            {error && (
              <p className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-3 py-2 rounded-lg border border-red-200 dark:border-red-800">
                {error}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Название *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputCls}
                  placeholder="Введите название..."
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Описание</label>
                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputCls}
                  placeholder="Опционально..."
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-xs"
              >
                <X className="w-3.5 h-3.5" />
                Отмена
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors text-xs"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-sm text-slate-400 dark:text-slate-500">{emptyLabel}</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-700">
          {items.map((item, i) => (
            <motion.div
              key={String(item[idKey])}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-800 dark:text-white">{item.name}</p>
                {item.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.description}</p>
                )}
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => openEdit(item)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setConfirmModal({ title: `Удалить «${item.name}»?`, id: item[idKey] })}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      <ConfirmModal
        open={!!confirmModal}
        title={confirmModal?.title ?? ''}
        confirmLabel="Удалить"
        onConfirm={() => confirmModal && handleDeleteConfirmed(confirmModal.id)}
        onCancel={() => setConfirmModal(null)}
      />
    </div>
  );
}

export function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [depts, pos] = await Promise.allSettled([
        apiClient.get<Department[]>('/api/departments/'),
        apiClient.get<Position[]>('/api/positions/'),
      ]);
      setDepartments(depts.status === 'fulfilled' ? depts.value : []);
      setPositions(pos.status === 'fulfilled' ? pos.value : []);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <SimpleList<Department>
        title="Подразделения"
        icon={Building2}
        items={departments}
        idKey="department_id"
        apiBase="/api/departments"
        emptyLabel="Нет подразделений"
        onDelete={(id) => setDepartments((prev) => prev.filter((d) => d.department_id !== id))}
        onReload={loadAll}
      />
      <SimpleList<Position>
        title="Должности"
        icon={Briefcase}
        items={positions}
        idKey="position_id"
        apiBase="/api/positions"
        emptyLabel="Нет должностей"
        onDelete={(id) => setPositions((prev) => prev.filter((p) => p.position_id !== id))}
        onReload={loadAll}
      />
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Pencil, Trash2, UserCog, ShieldCheck, Shield, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';

interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
}

interface UserRow {
  user_id: number;
  username: string;
  role: 'admin' | 'hr' | 'employee';
  employee_id?: number;
  is_active: boolean;
  employee?: Employee;
}

type FormMode = 'create' | 'edit' | null;

const roleMeta = {
  admin: { label: 'Администратор', icon: ShieldCheck, color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20' },
  hr: { label: 'HR-менеджер', icon: Shield, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20' },
  employee: { label: 'Сотрудник', icon: UserIcon, color: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700' },
};

export function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [editUser, setEditUser] = useState<UserRow | null>(null);
  const [form, setForm] = useState({ username: '', password: '', role: 'employee', employee_id: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [usrs, emps] = await Promise.allSettled([
        apiClient.get<UserRow[]>('/api/users/'),
        apiClient.get<Employee[]>('/api/employees/'),
      ]);
      setUsers(usrs.status === 'fulfilled' ? usrs.value : []);
      setEmployees(emps.status === 'fulfilled' ? emps.value : []);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditUser(null);
    setForm({ username: '', password: '', role: 'employee', employee_id: '', is_active: true });
    setError('');
    setFormMode('create');
  };

  const openEdit = (u: UserRow) => {
    setEditUser(u);
    setForm({
      username: u.username,
      password: '',
      role: u.role,
      employee_id: u.employee_id?.toString() ?? '',
      is_active: u.is_active,
    });
    setError('');
    setFormMode('edit');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        username: form.username,
        role: form.role,
        employee_id: form.employee_id ? Number(form.employee_id) : null,
        is_active: form.is_active,
      };
      if (form.password) payload.password = form.password;
      if (formMode === 'create') {
        if (!form.password) { setError('Пароль обязателен'); return; }
        await apiClient.post('/api/users/', { ...payload, password: form.password });
      } else if (editUser) {
        await apiClient.put(`/api/users/${editUser.user_id}`, payload);
      }
      setFormMode(null);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (userId: number) => {
    setUsers((prev) => prev.filter((u) => u.user_id !== userId));
    try {
      await apiClient.delete(`/api/users/${userId}`);
      toast.success('Пользователь удалён');
    } catch (err) {
      await loadAll();
      toast.error(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const usedEmployeeIds = new Set(
    users.filter((u) => u.user_id !== editUser?.user_id).map((u) => u.employee_id).filter(Boolean)
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Новый пользователь
        </button>
      </div>

      {/* Form panel */}
      {formMode && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
        >
          <h3 className="text-slate-800 dark:text-white mb-4">
            {formMode === 'create' ? 'Создать пользователя' : 'Редактировать пользователя'}
          </h3>
          <form onSubmit={handleSave} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Логин *
                </label>
                <input
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className={inputCls}
                  placeholder="ivan.petrov"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Пароль {formMode === 'edit' && '(оставьте пустым чтобы не менять)'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className={inputCls}
                  placeholder="••••••••"
                  required={formMode === 'create'}
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Роль *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className={inputCls}
                >
                  <option value="employee">Сотрудник</option>
                  <option value="hr">HR-менеджер</option>
                  <option value="admin">Администратор</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">
                  Привязать к сотруднику
                </label>
                <select
                  value={form.employee_id}
                  onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                  className={inputCls}
                >
                  <option value="">— Не привязан —</option>
                  {employees
                    .filter((e) => !usedEmployeeIds.has(e.employee_id))
                    .map((e) => (
                      <option key={e.employee_id} value={e.employee_id}>
                        {e.first_name} {e.last_name}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            {formMode === 'edit' && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-indigo-600"
                />
                <span className="text-sm text-slate-700 dark:text-slate-300">Активен</span>
              </label>
            )}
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

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {users.length === 0 ? (
            <div className="text-center py-16">
              <UserCog className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">Нет пользователей в системе</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                    <th className="text-left px-5 py-3 text-slate-600 dark:text-slate-300 font-medium">Логин</th>
                    <th className="text-left px-5 py-3 text-slate-600 dark:text-slate-300 font-medium">Роль</th>
                    <th className="text-left px-5 py-3 text-slate-600 dark:text-slate-300 font-medium hidden md:table-cell">Сотрудник</th>
                    <th className="text-left px-5 py-3 text-slate-600 dark:text-slate-300 font-medium hidden sm:table-cell">Статус</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {users.map((u, i) => {
                    const rm = roleMeta[u.role];
                    return (
                      <motion.tr
                        key={u.user_id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.04 }}
                        className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors"
                      >
                        <td className="px-5 py-4 text-slate-800 dark:text-white font-medium">
                          {u.username}
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full ${rm.color}`}>
                            <rm.icon className="w-3.5 h-3.5" />
                            {rm.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-600 dark:text-slate-300 hidden md:table-cell">
                          {u.employee
                            ? `${u.employee.first_name} ${u.employee.last_name}`
                            : '—'}
                        </td>
                        <td className="px-5 py-4 hidden sm:table-cell">
                          <span
                            className={`text-xs px-2.5 py-1 rounded-full ${
                              u.is_active
                                ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
                                : 'text-slate-500 bg-slate-100 dark:bg-slate-700'
                            }`}
                          >
                            {u.is_active ? 'Активен' : 'Деактивирован'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 justify-end">
                            <button
                              onClick={() => openEdit(u)}
                              className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setConfirmModal({ title: `Удалить пользователя «${u.username}»?`, onConfirm: () => handleDelete(u.user_id) })}
                              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Plus,
  Pencil,
  ListChecks,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';
import { EmployeeFormModal } from './EmployeeFormModal';
import { EmployeeOnboardingModal } from './EmployeeOnboardingModal';

export interface Department {
  department_id: number;
  name: string;
}

export interface Position {
  position_id: number;
  name: string;
}

export interface EmployeeRow {
  employee_id: number;
  first_name: string;
  last_name: string;
  middle_name?: string;
  email: string;
  phone?: string;
  hire_date?: string;
  department_id?: number;
  position_id?: number;
  mentor_id?: number;
}

export function EmployeesPage() {
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editEmployee, setEditEmployee] = useState<EmployeeRow | null>(null);
  const [onboardingEmployee, setOnboardingEmployee] = useState<EmployeeRow | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [deleting, setDeleting] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ title: string; message?: string; onConfirm: () => void } | null>(null);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [emps, depts, pos] = await Promise.allSettled([
        apiClient.get<EmployeeRow[]>('/api/employees/'),
        apiClient.get<Department[]>('/api/departments/'),
        apiClient.get<Position[]>('/api/positions/'),
      ]);
      setEmployees(emps.status === 'fulfilled' ? emps.value : []);
      setDepartments(depts.status === 'fulfilled' ? depts.value : []);
      setPositions(pos.status === 'fulfilled' ? pos.value : []);
    } finally {
      setLoading(false);
    }
  };

  const deptName = (id?: number) =>
    id ? departments.find((d) => d.department_id === id)?.name ?? '—' : '—';
  const posName = (id?: number) =>
    id ? positions.find((p) => p.position_id === id)?.name ?? '—' : '—';

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.first_name.toLowerCase().includes(q) ||
      e.last_name.toLowerCase().includes(q) ||
      (e.middle_name ?? '').toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q)
    );
  });

  const allSelected = filtered.length > 0 && filtered.every((e) => selectedIds.has(e.employee_id));
  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filtered.map((e) => e.employee_id)));
    }
  };
  const toggleOne = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleDeleteOne = async (emp: EmployeeRow) => {
    setEmployees((prev) => prev.filter((e) => e.employee_id !== emp.employee_id));
    setSelectedIds((prev) => { const n = new Set(prev); n.delete(emp.employee_id); return n; });
    try {
      await apiClient.delete(`/api/employees/${emp.employee_id}`);
      toast.success(`${emp.first_name} ${emp.last_name} удалён`);
    } catch (err) {
      await loadAll();
      toast.error(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  const handleDeleteSelected = async () => {
    const ids = [...selectedIds];
    const count = ids.length;
    setEmployees((prev) => prev.filter((e) => !selectedIds.has(e.employee_id)));
    setSelectedIds(new Set());
    setDeleting(true);
    try {
      await Promise.all(ids.map((id) => apiClient.delete(`/api/employees/${id}`)));
      toast.success(`Удалено сотрудников: ${count}`);
    } catch (err) {
      await loadAll();
      toast.error(err instanceof Error ? err.message : 'Ошибка удаления');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Поиск по имени или email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>
        <div className="flex gap-2">
          {selectedIds.size > 0 && (
            <button
              onClick={() => setConfirmModal({
                title: `Удалить ${selectedIds.size} сотрудник${selectedIds.size === 1 ? 'а' : selectedIds.size < 5 ? 'а' : 'ов'}?`,
                message: 'Это действие необратимо. Все данные удалённых сотрудников будут потеряны.',
                onConfirm: handleDeleteSelected,
              })}
              disabled={deleting}
              className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded-lg transition-colors text-sm"
            >
              <Trash2 className="w-4 h-4" />
              Удалить ({selectedIds.size})
            </button>
          )}
          <button
            onClick={() => { setEditEmployee(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Добавить сотрудника
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <User className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">
                {search ? 'Сотрудники не найдены' : 'Нет сотрудников в системе'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/50">
                    <th className="px-4 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={toggleAll}
                        className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </th>
                    <th className="text-left px-4 py-3 text-slate-600 dark:text-slate-300 font-medium">Сотрудник</th>
                    <th className="text-left px-4 py-3 text-slate-600 dark:text-slate-300 font-medium hidden md:table-cell">Отдел</th>
                    <th className="text-left px-4 py-3 text-slate-600 dark:text-slate-300 font-medium hidden lg:table-cell">Должность</th>
                    <th className="text-left px-4 py-3 text-slate-600 dark:text-slate-300 font-medium hidden lg:table-cell">Дата найма</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {filtered.map((emp, i) => (
                    <motion.tr
                      key={emp.employee_id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className={`transition-colors ${
                        selectedIds.has(emp.employee_id)
                          ? 'bg-indigo-50 dark:bg-indigo-900/20'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-700/30'
                      }`}
                    >
                      <td className="px-4 py-4">
                        <input
                          type="checkbox"
                          checked={selectedIds.has(emp.employee_id)}
                          onChange={() => toggleOne(emp.employee_id)}
                          className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-gradient-to-br from-indigo-400 to-purple-500 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                            {emp.first_name[0]}{emp.last_name[0]}
                          </div>
                          <div>
                            <p className="text-slate-800 dark:text-white font-medium">
                              {emp.last_name} {emp.first_name}{emp.middle_name ? ` ${emp.middle_name}` : ''}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400 text-xs">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600 dark:text-slate-300 hidden md:table-cell">
                        {deptName(emp.department_id)}
                      </td>
                      <td className="px-4 py-4 text-slate-600 dark:text-slate-300 hidden lg:table-cell">
                        {posName(emp.position_id)}
                      </td>
                      <td className="px-4 py-4 text-slate-500 dark:text-slate-400 hidden lg:table-cell">
                        {emp.hire_date ? new Date(emp.hire_date).toLocaleDateString('ru-RU') : '—'}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            onClick={() => { setEditEmployee(emp); setShowForm(true); }}
                            className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                            title="Редактировать"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setOnboardingEmployee(emp)}
                            className="p-2 rounded-lg text-slate-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                            title="Онбординг"
                          >
                            <ListChecks className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setConfirmModal({
                              title: `Удалить ${emp.first_name} ${emp.last_name}?`,
                              onConfirm: () => handleDeleteOne(emp),
                            })}
                            className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showForm && (
        <EmployeeFormModal
          employee={editEmployee}
          departments={departments}
          positions={positions}
          employees={employees}
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); loadAll(); }}
        />
      )}

      {onboardingEmployee && (
        <EmployeeOnboardingModal
          employee={onboardingEmployee}
          onClose={() => setOnboardingEmployee(null)}
        />
      )}

      <ConfirmModal
        open={!!confirmModal}
        title={confirmModal?.title ?? ''}
        message={confirmModal?.message}
        confirmLabel="Удалить"
        onConfirm={() => { confirmModal?.onConfirm(); setConfirmModal(null); }}
        onCancel={() => setConfirmModal(null)}
      />
    </div>
  );
}

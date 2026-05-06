import { useState } from 'react';
import { X } from 'lucide-react';
import { apiClient } from '../../api/client';
import { EmployeeRow, Department, Position } from './EmployeesPage';

interface Props {
  employee: EmployeeRow | null;
  departments: Department[];
  positions: Position[];
  employees: EmployeeRow[];
  onClose: () => void;
  onSaved: () => void;
}

export function EmployeeFormModal({
  employee,
  departments,
  positions,
  employees,
  onClose,
  onSaved,
}: Props) {
  const [form, setForm] = useState({
    first_name: employee?.first_name ?? '',
    last_name: employee?.last_name ?? '',
    middle_name: employee?.middle_name ?? '',
    email: employee?.email ?? '',
    phone: employee?.phone ?? '',
    hire_date: employee?.hire_date ?? '',
    department_id: employee?.department_id?.toString() ?? '',
    position_id: employee?.position_id?.toString() ?? '',
    mentor_id: employee?.mentor_id?.toString() ?? '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        first_name: form.first_name,
        last_name: form.last_name,
        middle_name: form.middle_name || null,
        email: form.email,
        phone: form.phone || null,
        hire_date: form.hire_date || null,
        department_id: form.department_id ? Number(form.department_id) : null,
        position_id: form.position_id ? Number(form.position_id) : null,
        mentor_id: form.mentor_id ? Number(form.mentor_id) : null,
      };

      if (employee) {
        await apiClient.put(`/api/employees/${employee.employee_id}`, payload);
      } else {
        await apiClient.post('/api/employees/', payload);
      }
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка сохранения');
    } finally {
      setLoading(false);
    }
  };

  const mentors = employees.filter((e) => !employee || e.employee_id !== employee.employee_id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-slate-800 dark:text-white">
            {employee ? 'Редактировать сотрудника' : 'Новый сотрудник'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Имя *">
              <input
                required
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                className={inputCls}
                placeholder="Иван"
              />
            </Field>
            <Field label="Фамилия *">
              <input
                required
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                className={inputCls}
                placeholder="Петров"
              />
            </Field>
          </div>

          <Field label="Отчество">
            <input
              value={form.middle_name}
              onChange={(e) => setForm({ ...form, middle_name: e.target.value })}
              className={inputCls}
              placeholder="Сергеевич"
            />
          </Field>

          <Field label="Email *">
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputCls}
              placeholder="ivan@company.ru"
            />
          </Field>

          <Field label="Телефон">
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputCls}
              placeholder="+7 (999) 123-45-67"
            />
          </Field>

          <Field label="Дата найма">
            <input
              type="date"
              value={form.hire_date}
              onChange={(e) => setForm({ ...form, hire_date: e.target.value })}
              className={inputCls}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Отдел">
              <select
                value={form.department_id}
                onChange={(e) => setForm({ ...form, department_id: e.target.value })}
                className={inputCls}
              >
                <option value="">— Не выбрано —</option>
                {departments.map((d) => (
                  <option key={d.department_id} value={d.department_id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Должность">
              <select
                value={form.position_id}
                onChange={(e) => setForm({ ...form, position_id: e.target.value })}
                className={inputCls}
              >
                <option value="">— Не выбрано —</option>
                {positions.map((p) => (
                  <option key={p.position_id} value={p.position_id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Наставник">
            <select
              value={form.mentor_id}
              onChange={(e) => setForm({ ...form, mentor_id: e.target.value })}
              className={inputCls}
            >
              <option value="">— Не выбрано —</option>
              {mentors.map((m) => (
                <option key={m.employee_id} value={m.employee_id}>
                  {m.first_name} {m.last_name}
                </option>
              ))}
            </select>
          </Field>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors text-sm"
            >
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputCls =
  'w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">{label}</label>
      {children}
    </div>
  );
}

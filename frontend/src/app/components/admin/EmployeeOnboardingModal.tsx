import { useState, useEffect } from 'react';
import { X, Plus, Trash2, CheckCircle2, Clock, Circle, FileText, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';
import { EmployeeRow } from './EmployeesPage';

interface OnboardingTask {
  task_id: number;
  title: string;
  description?: string;
  mandatory: boolean;
}

interface EmployeeTask {
  employee_id: number;
  task_id: number;
  status: 'pending' | 'in_progress' | 'completed';
  due_date?: string;
  task?: OnboardingTask;
}

interface Document {
  document_id: number;
  name: string;
  type?: string;
}

interface EmployeeDocument {
  employee_id: number;
  document_id: number;
  status: 'pending' | 'signed';
  document?: Document;
}

interface Course {
  course_id: number;
  title: string;
  description?: string;
}

interface EmployeeCourse {
  employee_id: number;
  course_id: number;
  status: 'assigned' | 'in_progress' | 'completed';
  progress_percent?: number;
  total_topics?: number;
  completed_topics?: number;
  title?: string;
}

interface Props {
  employee: EmployeeRow;
  onClose: () => void;
}

type Tab = 'tasks' | 'documents' | 'courses';

export function EmployeeOnboardingModal({ employee, onClose }: Props) {
  const [tab, setTab] = useState<Tab>('tasks');
  const [employeeTasks, setEmployeeTasks] = useState<EmployeeTask[]>([]);
  const [employeeDocs, setEmployeeDocs] = useState<EmployeeDocument[]>([]);
  const [employeeCourses, setEmployeeCourses] = useState<EmployeeCourse[]>([]);
  const [allTasks, setAllTasks] = useState<OnboardingTask[]>([]);
  const [allDocs, setAllDocs] = useState<Document[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);
  const [showTaskPicker, setShowTaskPicker] = useState(false);
  const [showDocPicker, setShowDocPicker] = useState(false);
  const [showCoursePicker, setShowCoursePicker] = useState(false);
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [et, ed, ec, at, ad, ac] = await Promise.allSettled([
        apiClient.get<EmployeeTask[]>(`/api/employees/${employee.employee_id}/tasks`),
        apiClient.get<EmployeeDocument[]>(`/api/employees/${employee.employee_id}/documents`),
        apiClient.get<EmployeeCourse[]>(`/api/employees/${employee.employee_id}/courses`),
        apiClient.get<OnboardingTask[]>('/api/onboarding-tasks/'),
        apiClient.get<Document[]>('/api/documents/'),
        apiClient.get<Course[]>('/api/courses/'),
      ]);
      setEmployeeTasks(et.status === 'fulfilled' ? et.value : []);
      setEmployeeDocs(ed.status === 'fulfilled' ? ed.value : []);
      setEmployeeCourses(ec.status === 'fulfilled' ? ec.value : []);
      setAllTasks(at.status === 'fulfilled' ? at.value : []);
      setAllDocs(ad.status === 'fulfilled' ? ad.value : []);
      setAllCourses(ac.status === 'fulfilled' ? ac.value : []);
    } finally {
      setLoading(false);
    }
  };

  const assignedTaskIds = new Set(employeeTasks.map((t) => t.task_id));
  const assignedDocIds = new Set(employeeDocs.map((d) => d.document_id));
  const assignedCourseIds = new Set(employeeCourses.map((c) => c.course_id));

  const handleAssignCourse = async (courseId: number) => {
    try {
      await apiClient.post(`/api/employees/${employee.employee_id}/courses`, {
        employee_id: employee.employee_id,
        course_id: courseId,
      });
      await loadData();
      setShowCoursePicker(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleRemoveCourse = async (courseId: number) => {
    setEmployeeCourses((prev) => prev.filter((c) => c.course_id !== courseId));
    try {
      await apiClient.delete(`/api/employees/${employee.employee_id}/courses/${courseId}`);
      toast.success('Курс снят');
    } catch (err) {
      await loadData();
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleAssignTask = async (taskId: number) => {
    try {
      await apiClient.post(`/api/employees/${employee.employee_id}/tasks`, {
        employee_id: employee.employee_id,
        task_id: taskId,
        status: 'pending',
        due_date: dueDate || null,
      });
      await loadData();
      setShowTaskPicker(false);
      toast.success('Задача назначена');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleRemoveTask = async (taskId: number) => {
    setEmployeeTasks((prev) => prev.filter((t) => t.task_id !== taskId));
    try {
      await apiClient.delete(`/api/employees/${employee.employee_id}/tasks/${taskId}`);
      toast.success('Задача удалена');
    } catch (err) {
      await loadData();
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleAssignDoc = async (docId: number) => {
    try {
      await apiClient.post(`/api/employees/${employee.employee_id}/documents`, {
        employee_id: employee.employee_id,
        document_id: docId,
        status: 'pending',
      });
      await loadData();
      setShowDocPicker(false);
      toast.success('Документ назначен');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const handleRemoveDoc = async (docId: number) => {
    setEmployeeDocs((prev) => prev.filter((d) => d.document_id !== docId));
    try {
      await apiClient.delete(`/api/employees/${employee.employee_id}/documents/${docId}`);
      toast.success('Документ удалён');
    } catch (err) {
      await loadData();
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const statusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle2 className="w-4 h-4 text-green-500" />;
    if (status === 'in_progress') return <Clock className="w-4 h-4 text-blue-500" />;
    return <Circle className="w-4 h-4 text-slate-400" />;
  };

  const statusText = (status: string) => {
    if (status === 'completed') return 'Выполнено';
    if (status === 'in_progress') return 'В работе';
    return 'Ожидает';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <div>
            <h2 className="text-slate-800 dark:text-white">
              Онбординг: {employee.first_name} {employee.last_name}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{employee.email}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-3 border-b border-slate-200 dark:border-slate-700 flex-shrink-0">
          <button
            onClick={() => setTab('tasks')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              tab === 'tasks'
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            Задачи
            <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
              {employeeTasks.length}
            </span>
          </button>
          <button
            onClick={() => setTab('documents')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              tab === 'documents'
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            Документы
            <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
              {employeeDocs.length}
            </span>
          </button>
          <button
            onClick={() => setTab('courses')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors ${
              tab === 'courses'
                ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Курсы
            <span className="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
              {employeeCourses.length}
            </span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* TASKS TAB */}
              {tab === 'tasks' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      onClick={() => setShowTaskPicker(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Назначить задачу
                    </button>
                  </div>

                  {employeeTasks.length === 0 ? (
                    <p className="text-center text-slate-500 dark:text-slate-400 py-8 text-sm">
                      Нет назначенных задач
                    </p>
                  ) : (
                    employeeTasks.map((t) => (
                      <div
                        key={t.task_id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30"
                      >
                        {statusIcon(t.status)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-800 dark:text-white truncate">
                            {t.task?.title ?? `Задача #${t.task_id}`}
                            {t.task?.mandatory && (
                              <span className="ml-2 text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded">
                                Обязательно
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {statusText(t.status)}
                            {t.due_date && ` · до ${new Date(t.due_date).toLocaleDateString('ru-RU')}`}
                          </p>
                        </div>
                        <button
                          onClick={() => setConfirmModal({ title: `Снять задачу «${t.task?.title ?? t.task_id}»?`, onConfirm: () => handleRemoveTask(t.task_id) })}
                          className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}

                  {/* Task picker */}
                  {showTaskPicker && (
                    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          Выберите задачи для назначения
                        </p>
                        <button onClick={() => setShowTaskPicker(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mb-3">
                        <label className="text-xs text-slate-500 dark:text-slate-400 mb-1 block">
                          Срок выполнения (опционально)
                        </label>
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {allTasks
                          .filter((t) => !assignedTaskIds.has(t.task_id))
                          .map((t) => (
                            <button
                              key={t.task_id}
                              onClick={() => handleAssignTask(t.task_id)}
                              className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border border-slate-200 dark:border-slate-600 text-left transition-colors"
                            >
                              <Plus className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                              <span className="text-sm text-slate-700 dark:text-slate-300">{t.title}</span>
                              {t.mandatory && (
                                <span className="ml-auto text-xs text-red-500">обязательно</span>
                              )}
                            </button>
                          ))}
                        {allTasks.filter((t) => !assignedTaskIds.has(t.task_id)).length === 0 && (
                          <p className="text-sm text-slate-500 text-center py-4">
                            Все задачи уже назначены
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* DOCUMENTS TAB */}
              {tab === 'documents' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      onClick={() => setShowDocPicker(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Назначить документ
                    </button>
                  </div>

                  {employeeDocs.length === 0 ? (
                    <p className="text-center text-slate-500 dark:text-slate-400 py-8 text-sm">
                      Нет назначенных документов
                    </p>
                  ) : (
                    employeeDocs.map((d) => (
                      <div
                        key={d.document_id}
                        className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30"
                      >
                        <FileText
                          className={`w-4 h-4 ${
                            d.status === 'signed'
                              ? 'text-green-500'
                              : 'text-orange-400'
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-800 dark:text-white truncate">
                            {d.document?.name ?? `Документ #${d.document_id}`}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {d.status === 'signed' ? 'Подписан' : 'Ожидает подписи'}
                          </p>
                        </div>
                        <button
                          onClick={() => setConfirmModal({ title: `Снять документ «${d.document?.name ?? d.document_id}»?`, onConfirm: () => handleRemoveDoc(d.document_id) })}
                          className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}

                  {/* Document picker */}
                  {showDocPicker && (
                    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          Выберите документы для назначения
                        </p>
                        <button onClick={() => setShowDocPicker(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {allDocs
                          .filter((d) => !assignedDocIds.has(d.document_id))
                          .map((d) => (
                            <button
                              key={d.document_id}
                              onClick={() => handleAssignDoc(d.document_id)}
                              className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border border-slate-200 dark:border-slate-600 text-left transition-colors"
                            >
                              <Plus className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                              <span className="text-sm text-slate-700 dark:text-slate-300">{d.name}</span>
                              {d.type && (
                                <span className="ml-auto text-xs text-slate-400">{d.type}</span>
                              )}
                            </button>
                          ))}
                        {allDocs.filter((d) => !assignedDocIds.has(d.document_id)).length === 0 && (
                          <p className="text-sm text-slate-500 text-center py-4">
                            Все документы уже назначены
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* COURSES TAB */}
              {tab === 'courses' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      onClick={() => setShowCoursePicker(true)}
                      className="flex items-center gap-2 px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Назначить курс
                    </button>
                  </div>

                  {employeeCourses.length === 0 ? (
                    <p className="text-center text-slate-500 dark:text-slate-400 py-8 text-sm">
                      Нет назначенных курсов
                    </p>
                  ) : (
                    employeeCourses.map((c) => {
                      const courseInfo = allCourses.find((ac) => ac.course_id === c.course_id);
                      const statusColor =
                        c.status === 'completed'
                          ? 'text-green-500'
                          : c.status === 'in_progress'
                          ? 'text-blue-500'
                          : 'text-slate-400';
                      const statusLabel =
                        c.status === 'completed' ? 'Завершён' :
                        c.status === 'in_progress' ? 'В процессе' : 'Назначен';
                      return (
                        <div
                          key={c.course_id}
                          className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30"
                        >
                          <BookOpen className={`w-4 h-4 flex-shrink-0 ${statusColor}`} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-800 dark:text-white truncate">
                              {courseInfo?.title ?? `Курс #${c.course_id}`}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {statusLabel}
                              {c.total_topics != null && ` · ${c.completed_topics ?? 0}/${c.total_topics} тем`}
                            </p>
                          </div>
                          <button
                            onClick={() => setConfirmModal({ title: `Снять курс «${courseInfo?.title ?? c.course_id}»?`, onConfirm: () => handleRemoveCourse(c.course_id) })}
                            className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })
                  )}

                  {/* Course picker */}
                  {showCoursePicker && (
                    <div className="mt-4 p-4 bg-slate-50 dark:bg-slate-700/50 rounded-lg border border-slate-200 dark:border-slate-600">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          Выберите курс для назначения
                        </p>
                        <button onClick={() => setShowCoursePicker(false)} className="text-slate-400 hover:text-slate-600">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {allCourses
                          .filter((c) => !assignedCourseIds.has(c.course_id))
                          .map((c) => (
                            <button
                              key={c.course_id}
                              onClick={() => handleAssignCourse(c.course_id)}
                              className="w-full flex items-center gap-3 p-2.5 rounded-lg bg-white dark:bg-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 border border-slate-200 dark:border-slate-600 text-left transition-colors"
                            >
                              <Plus className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                              <span className="text-sm text-slate-700 dark:text-slate-300">{c.title}</span>
                            </button>
                          ))}
                        {allCourses.filter((c) => !assignedCourseIds.has(c.course_id)).length === 0 && (
                          <p className="text-sm text-slate-500 text-center py-4">
                            Все курсы уже назначены
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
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

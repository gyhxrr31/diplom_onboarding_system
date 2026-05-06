import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import {
  LogOut,
  BookOpen,
  FileText,
  CheckCircle2,
  Trophy,
  GraduationCap,
  User,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  PlayCircle,
  Clock,
  ExternalLink,
  Minimize2,
  MonitorPlay,
  X,
} from 'lucide-react';
import { Employee, EmployeeTask, CourseWithProgress, CourseDetail, EmployeeDocument } from '../App';
import { TasksList } from './TasksList';
import { DocumentsList } from './DocumentsList';
import { ThemeToggle } from './ThemeToggle';
import { apiClient } from '../api/client';

interface DashboardScreenProps {
  employee: Employee;
  onLogout: () => void;
}

type TabType = 'tasks' | 'courses' | 'documents';

export function DashboardScreen({ employee, onLogout }: DashboardScreenProps) {
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [tasks, setTasks] = useState<EmployeeTask[]>([]);
  const [courses, setCourses] = useState<CourseWithProgress[]>([]);
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [expandedCourse, setExpandedCourse] = useState<number | null>(null);
  const [courseDetails, setCourseDetails] = useState<Record<number, CourseDetail>>({});
  const [courseDetailLoading, setCourseDetailLoading] = useState<number | null>(null);
  const [expandedTopic, setExpandedTopic] = useState<number | null>(null);
  const [completingTopic, setCompletingTopic] = useState<number | null>(null);
  const [congDismissed, setCongDismissed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([loadTasks(), loadCourses(), loadDocuments()]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadTasks = async () => {
    try {
      const data = await apiClient.get<EmployeeTask[]>(
        `/api/employees/${employee.employee_id}/tasks`
      );
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.warn('Tasks API недоступен:', error instanceof Error ? error.message : error);
      setTasks([]);
    }
  };

  const loadCourses = async () => {
    try {
      const data = await apiClient.get<CourseWithProgress[]>(
        `/api/employees/${employee.employee_id}/courses`
      );
      setCourses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.warn('Courses API недоступен:', error instanceof Error ? error.message : error);
      setCourses([]);
    }
  };

  const loadDocuments = async () => {
    try {
      const data = await apiClient.get<EmployeeDocument[]>(
        `/api/employees/${employee.employee_id}/documents`
      );
      setDocuments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.warn('Documents API недоступен:', error instanceof Error ? error.message : error);
      setDocuments([]);
    }
  };

  const updateTaskStatus = async (
    taskId: number,
    status: 'pending' | 'in_progress' | 'completed'
  ) => {
    try {
      await apiClient.patch(
        `/api/employees/${employee.employee_id}/tasks/${taskId}`,
        {
          status,
          completed_at: status === 'completed' ? new Date().toISOString() : null,
        }
      );
      await loadTasks();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Ошибка при обновлении статуса задачи.');
    }
  };

  const toggleCourse = async (courseId: number) => {
    if (expandedCourse === courseId) {
      setExpandedCourse(null);
      return;
    }
    setExpandedCourse(courseId);
    setExpandedTopic(null);

    let detail = courseDetails[courseId];
    if (!detail) {
      setCourseDetailLoading(courseId);
      try {
        detail = await apiClient.get<CourseDetail>(
          `/api/employees/${employee.employee_id}/courses/${courseId}`
        );
        setCourseDetails((prev) => ({ ...prev, [courseId]: detail }));
      } catch (e) {
        console.error('Ошибка загрузки курса:', e);
        return;
      } finally {
        setCourseDetailLoading(null);
      }
    }
    // Auto-expand first incomplete topic
    const firstIncomplete = detail.topics.find((t) => !t.completed);
    if (firstIncomplete) setExpandedTopic(firstIncomplete.topic_id);
  };

  const completeTopic = async (courseId: number, topicId: number) => {
    setCompletingTopic(topicId);
    try {
      await apiClient.post(
        `/api/employees/${employee.employee_id}/courses/${courseId}/topics/${topicId}/complete`,
        {}
      );
      const updated = await apiClient.get<CourseDetail>(
        `/api/employees/${employee.employee_id}/courses/${courseId}`
      );
      setCourseDetails((prev) => ({ ...prev, [courseId]: updated }));
      await loadCourses();
      // Auto-advance to next incomplete topic
      const nextTopic = updated.topics.find((t) => !t.completed);
      setExpandedTopic(nextTopic ? nextTopic.topic_id : null);
    } catch (e) {
      console.error('Ошибка при отметке темы:', e);
    } finally {
      setCompletingTopic(null);
    }
  };

  const updateDocumentStatus = async (
    documentId: number,
    status: 'pending' | 'signed'
  ) => {
    try {
      await apiClient.patch(
        `/api/employees/${employee.employee_id}/documents/${documentId}`,
        {
          status,
          signed_at: status === 'signed' ? new Date().toISOString() : null,
        }
      );
      await loadDocuments();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Ошибка при обновлении статуса документа.');
    }
  };

  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const totalTasks = tasks.length;
  const progress = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
  const signedDocs = documents.filter((d) => d.status === 'signed').length;
  const totalDocs = documents.length;

  const tabs = [
    { id: 'tasks' as TabType, label: 'Задачи', icon: CheckCircle2, count: totalTasks },
    { id: 'courses' as TabType, label: 'Курсы', icon: BookOpen, count: courses.length },
    { id: 'documents' as TabType, label: 'Документы', icon: FileText, count: totalDocs },
  ];

  return (
    <div className="size-full flex flex-col bg-slate-50 dark:bg-slate-900">
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl text-slate-800 dark:text-white">
                Добро пожаловать, {employee.first_name}!
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{employee.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 text-slate-600 dark:text-slate-300 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Выйти
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="text-2xl text-slate-800 dark:text-white">
                  {completedTasks}/{totalTasks}
                </span>
              </div>
              <h3 className="text-sm text-slate-600 dark:text-slate-400 mb-2">Задачи выполнены</h3>
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <span className="text-2xl text-slate-800 dark:text-white">{courses.length}</span>
              </div>
              <h3 className="text-sm text-slate-600 dark:text-slate-400">Назначенных курсов</h3>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-6"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-2xl text-slate-800 dark:text-white">
                  {signedDocs}/{totalDocs}
                </span>
              </div>
              <h3 className="text-sm text-slate-600 dark:text-slate-400">Документы подписаны</h3>
            </motion.div>
          </div>

          {employee.hire_date && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="flex items-center gap-3 mb-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-xl"
            >
              <User className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                Дата начала работы:{' '}
                <strong>
                  {new Date(employee.hire_date).toLocaleDateString('ru-RU', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </strong>
              </p>
            </motion.div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700">
            <div className="border-b border-slate-200 dark:border-slate-700">
              <div className="flex gap-1 p-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-6 py-3 rounded-lg transition-all ${
                      activeTab === tab.id
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    {tab.label}
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        activeTab === tab.id
                          ? 'bg-indigo-100 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300'
                          : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-8 h-8 border-4 border-indigo-200 dark:border-indigo-800 border-t-indigo-600 dark:border-t-indigo-400 rounded-full animate-spin" />
                </div>
              ) : (
                <>
                  {activeTab === 'tasks' && (
                    <TasksList tasks={tasks} onUpdateStatus={updateTaskStatus} />
                  )}
                  {activeTab === 'courses' && (
                    <div className="space-y-3">
                      {courses.length === 0 ? (
                        <p className="text-center text-slate-500 dark:text-slate-400 py-8 text-sm">
                          Нет назначенных курсов
                        </p>
                      ) : (
                        courses.map((c, index) => {
                          const statusColor =
                            c.status === 'completed'
                              ? 'bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                              : c.status === 'in_progress'
                              ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
                          const statusLabel =
                            c.status === 'completed' ? 'Завершён' :
                            c.status === 'in_progress' ? 'В процессе' : 'Назначен';
                          const isExpanded = expandedCourse === c.course_id;
                          const detail = courseDetails[c.course_id];
                          const isLoadingDetail = courseDetailLoading === c.course_id;

                          return (
                            <motion.div
                              key={c.course_id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 rounded-xl overflow-hidden"
                            >
                              <button
                                onClick={() => toggleCourse(c.course_id)}
                                className="w-full p-4 flex items-start gap-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                              >
                                <div className="w-11 h-11 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 shadow">
                                  <BookOpen className="w-5 h-5 text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <p className="text-sm text-slate-800 dark:text-white truncate">{c.title}</p>
                                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${statusColor}`}>
                                      {statusLabel}
                                    </span>
                                  </div>
                                  {c.description && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{c.description}</p>
                                  )}
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-slate-200 dark:bg-slate-600 rounded-full h-1.5">
                                      <div
                                        className="bg-gradient-to-r from-indigo-500 to-purple-600 h-1.5 rounded-full transition-all"
                                        style={{ width: `${c.progress_percent}%` }}
                                      />
                                    </div>
                                    <span className="text-xs text-slate-500 dark:text-slate-400 flex-shrink-0">
                                      {c.completed_topics}/{c.total_topics} тем
                                    </span>
                                  </div>
                                </div>
                                {isExpanded
                                  ? <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />
                                  : <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 mt-1" />
                                }
                              </button>

                              <AnimatePresence>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40"
                                  >
                                    {isLoadingDetail ? (
                                      <div className="flex justify-center py-6">
                                        <div className="w-6 h-6 border-4 border-indigo-200 border-t-indigo-500 rounded-full animate-spin" />
                                      </div>
                                    ) : detail ? (
                                      <div className="p-4 space-y-2">
                                        {detail.topics.length === 0 && (
                                          <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-2">Тем нет</p>
                                        )}
                                        {detail.topics.map((topic) => (
                                          <div
                                            key={topic.topic_id}
                                            className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                                          >
                                            <div className="flex items-center gap-3 p-3">
                                              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                                                topic.completed
                                                  ? 'bg-green-100 dark:bg-green-900/30'
                                                  : 'bg-slate-100 dark:bg-slate-700'
                                              }`}>
                                                {topic.completed
                                                  ? <CheckCircle2 className="w-4 h-4 text-green-500" />
                                                  : <Clock className="w-4 h-4 text-slate-400" />
                                                }
                                              </div>
                                              <button
                                                onClick={() => setExpandedTopic(
                                                  expandedTopic === topic.topic_id ? null : topic.topic_id
                                                )}
                                                className="flex-1 text-left"
                                              >
                                                <p className={`text-sm ${topic.completed ? 'text-slate-400 dark:text-slate-500 line-through' : 'text-slate-800 dark:text-white'}`}>
                                                  {topic.title}
                                                </p>
                                                {topic.videos.length > 0 && (
                                                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                    {topic.videos.length} видео
                                                  </p>
                                                )}
                                              </button>
                                              {expandedTopic === topic.topic_id
                                                ? <ChevronUp className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                                : <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                                              }
                                            </div>

                                            <AnimatePresence>
                                              {expandedTopic === topic.topic_id && (
                                                <motion.div
                                                  initial={{ height: 0, opacity: 0 }}
                                                  animate={{ height: 'auto', opacity: 1 }}
                                                  exit={{ height: 0, opacity: 0 }}
                                                  transition={{ duration: 0.2 }}
                                                  className="border-t border-slate-100 dark:border-slate-700 p-4 space-y-3"
                                                >
                                                  {topic.markdown_content && (
                                                    <div className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-slate-400
                                                      [&_h1]:text-lg [&_h1]:font-bold [&_h1]:text-slate-800 [&_h1]:dark:text-white [&_h1]:mt-4 [&_h1]:mb-2
                                                      [&_h2]:text-base [&_h2]:font-semibold [&_h2]:text-slate-800 [&_h2]:dark:text-white [&_h2]:mt-3 [&_h2]:mb-1
                                                      [&_h3]:text-sm [&_h3]:font-semibold [&_h3]:text-slate-700 [&_h3]:dark:text-slate-300 [&_h3]:mt-3 [&_h3]:mb-1
                                                      [&_p]:text-sm [&_p]:leading-relaxed [&_p]:my-1
                                                      [&_ul]:list-disc [&_ul]:list-inside [&_ul]:space-y-0.5 [&_ul]:text-sm
                                                      [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:space-y-0.5 [&_ol]:text-sm
                                                      [&_li]:text-sm
                                                      [&_strong]:font-semibold [&_strong]:text-slate-800 [&_strong]:dark:text-slate-200
                                                      [&_code]:px-1 [&_code]:py-0.5 [&_code]:bg-slate-100 [&_code]:dark:bg-slate-700 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono
                                                      [&_pre]:bg-slate-100 [&_pre]:dark:bg-slate-700 [&_pre]:rounded-lg [&_pre]:p-3 [&_pre]:overflow-x-auto
                                                      [&_pre_code]:bg-transparent [&_pre_code]:p-0
                                                      [&_blockquote]:border-l-4 [&_blockquote]:border-indigo-300 [&_blockquote]:dark:border-indigo-600 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-slate-500
                                                      [&_a]:text-indigo-600 [&_a]:dark:text-indigo-400 [&_a]:underline
                                                      [&_hr]:border-slate-200 [&_hr]:dark:border-slate-600
                                                      [&_table]:text-sm [&_table]:w-full
                                                      [&_th]:text-left [&_th]:font-semibold [&_th]:p-2 [&_th]:border [&_th]:border-slate-200 [&_th]:dark:border-slate-600
                                                      [&_td]:p-2 [&_td]:border [&_td]:border-slate-200 [&_td]:dark:border-slate-600">
                                                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                                        {topic.markdown_content}
                                                      </ReactMarkdown>
                                                    </div>
                                                  )}
                                                  {topic.videos.length > 0 && (
                                                    <div className="space-y-2">
                                                      <p className="text-xs text-slate-500 dark:text-slate-400">Видео:</p>
                                                      {topic.videos.map((v) => (
                                                        <VideoEmbed key={v.video_id} url={v.video_url} title={v.title} />
                                                      ))}
                                                    </div>
                                                  )}
                                                  {!topic.markdown_content && topic.videos.length === 0 && (
                                                    <p className="text-xs text-slate-400 dark:text-slate-500">Нет дополнительных материалов</p>
                                                  )}
                                                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                                                    {topic.completed ? (
                                                      <div className="flex items-center justify-center gap-2 py-2 text-green-600 dark:text-green-400">
                                                        <CheckCircle2 className="w-5 h-5" />
                                                        <span className="text-sm">Тема пройдена</span>
                                                      </div>
                                                    ) : (
                                                      <button
                                                        onClick={() => completeTopic(c.course_id, topic.topic_id)}
                                                        disabled={completingTopic === topic.topic_id}
                                                        className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm transition-colors flex items-center justify-center gap-2"
                                                      >
                                                        {completingTopic === topic.topic_id ? (
                                                          <>
                                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                            Отмечаем...
                                                          </>
                                                        ) : (
                                                          <>
                                                            <CheckCircle2 className="w-4 h-4" />
                                                            Отметить тему как пройденную
                                                          </>
                                                        )}
                                                      </button>
                                                    )}
                                                  </div>
                                                </motion.div>
                                              )}
                                            </AnimatePresence>
                                          </div>
                                        ))}
                                      </div>
                                    ) : null}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  )}
                  {activeTab === 'documents' && (
                    <DocumentsList documents={documents} onUpdateStatus={updateDocumentStatus} />
                  )}
                </>
              )}
            </div>
          </div>

          <AnimatePresence>
            {progress === 100 && totalTasks > 0 && !congDismissed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                transition={{ duration: 0.25 }}
                className="mt-6 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl shadow-lg p-6 text-white relative"
              >
                <button
                  onClick={() => setCongDismissed(true)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg hover:bg-white/20 transition-colors"
                  title="Закрыть"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-xl mb-1">Поздравляем!</h3>
                    <p className="text-green-100">Вы успешно завершили процесс онбординга!</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function ensureAbsoluteUrl(url: string): string {
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function getYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function getVimeoId(url: string): string | null {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return m ? m[1] : null;
}

function VideoEmbed({ url, title }: { url: string; title: string }) {
  const [collapsed, setCollapsed] = useState(false);
  const safeUrl = ensureAbsoluteUrl(url);
  const ytId = getYouTubeId(safeUrl);
  const vimeoId = getVimeoId(safeUrl);

  const openMiniWindow = (e: React.MouseEvent) => {
    e.stopPropagation();
    const pipUrl = ytId
      ? `https://www.youtube.com/watch?v=${ytId}`
      : vimeoId
      ? `https://vimeo.com/${vimeoId}`
      : safeUrl;
    window.open(pipUrl, 'video_pip',
      'width=480,height=290,toolbar=0,menubar=0,location=0,status=0,scrollbars=0,resizable=1');
  };

  if (!ytId && !vimeoId) {
    return (
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); window.open(safeUrl, '_blank', 'noopener,noreferrer'); }}
        className="w-full flex items-center gap-2 p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors group text-left"
      >
        <PlayCircle className="w-4 h-4 text-indigo-500 flex-shrink-0" />
        <span className="text-sm text-indigo-700 dark:text-indigo-300 truncate flex-1">{title}</span>
        <ExternalLink className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
      </button>
    );
  }

  const embedSrc = ytId
    ? `https://www.youtube.com/embed/${ytId}?rel=0`
    : `https://player.vimeo.com/video/${vimeoId}`;
  const embedAllow = ytId
    ? 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
    : 'autoplay; fullscreen; picture-in-picture';

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden bg-black">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 backdrop-blur-sm">
        <PlayCircle className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
        <span className="text-xs text-slate-300 truncate flex-1">{title}</span>
        <button
          type="button"
          onClick={openMiniWindow}
          title="Открыть в мини-окне"
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
        >
          <MonitorPlay className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); setCollapsed((c) => !c); }}
          title={collapsed ? 'Развернуть' : 'Свернуть'}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
        >
          {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Player */}
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: 'hidden' }}
          >
            <div className="relative pb-[56.25%] h-0">
              <iframe
                className="absolute inset-0 w-full h-full"
                src={embedSrc}
                title={title}
                allow={embedAllow}
                allowFullScreen
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

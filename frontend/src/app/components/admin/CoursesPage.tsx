import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Pencil, Trash2, BookOpen, ChevronDown, ChevronRight, PlayCircle, FileText, X, Check, Link } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '../../api/client';
import { ConfirmModal } from '../ui/ConfirmModal';

interface TopicVideo {
  video_id: number;
  topic_id: number;
  title: string;
  video_url: string;
}

interface CourseTopic {
  topic_id: number;
  course_id: number;
  title: string;
  markdown_content?: string;
  order_index: number;
  videos: TopicVideo[];
}

interface Course {
  course_id: number;
  title: string;
  description?: string;
  topics: CourseTopic[];
}

export function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editCourse, setEditCourse] = useState<Course | null>(null);
  const [courseForm, setCourseForm] = useState({ title: '', description: '' });
  const [savingCourse, setSavingCourse] = useState(false);
  const [error, setError] = useState('');
  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get<Course[]>('/api/courses/');
      setCourses(data);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const openCreateCourse = () => {
    setEditCourse(null);
    setCourseForm({ title: '', description: '' });
    setError('');
    setShowCourseForm(true);
  };

  const openEditCourse = (c: Course) => {
    setEditCourse(c);
    setCourseForm({ title: c.title, description: c.description ?? '' });
    setError('');
    setShowCourseForm(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingCourse(true);
    try {
      const payload = { title: courseForm.title, description: courseForm.description || null };
      if (editCourse) {
        await apiClient.put(`/api/courses/${editCourse.course_id}`, payload);
      } else {
        await apiClient.post('/api/courses/', payload);
      }
      setShowCourseForm(false);
      await loadCourses();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSavingCourse(false);
    }
  };

  const handleDeleteCourse = async (courseId: number) => {
    setCourses((prev) => prev.filter((c) => c.course_id !== courseId));
    if (expanded === courseId) setExpanded(null);
    try {
      await apiClient.delete(`/api/courses/${courseId}`);
      toast.success('Курс удалён');
    } catch (err) {
      await loadCourses();
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={openCreateCourse}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors text-sm"
        >
          <Plus className="w-4 h-4" />
          Новый курс
        </button>
      </div>

      {showCourseForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6"
        >
          <h3 className="text-slate-800 dark:text-white mb-4">
            {editCourse ? 'Редактировать курс' : 'Новый курс'}
          </h3>
          <form onSubmit={handleSaveCourse} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Название *</label>
              <input
                required
                value={courseForm.title}
                onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                className={inputCls}
                placeholder="Введение в компанию"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1">Описание</label>
              <textarea
                value={courseForm.description}
                onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                rows={2}
                className={inputCls}
              />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowCourseForm(false)} className={cancelBtnCls}>
                Отмена
              </button>
              <button type="submit" disabled={savingCourse} className={saveBtnCls}>
                {savingCourse ? 'Сохранение...' : 'Сохранить'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-center py-16">
          <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400">Нет курсов</p>
        </div>
      ) : (
        <div className="space-y-3">
          {courses.map((course, i) => (
            <motion.div
              key={course.course_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <div className="flex items-center gap-4 p-5">
                <button
                  onClick={() => setExpanded(expanded === course.course_id ? null : course.course_id)}
                  className="flex items-center gap-4 flex-1 text-left min-w-0"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800 dark:text-white">{course.title}</p>
                    {course.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{course.description}</p>
                    )}
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                      {course.topics.length} тем
                    </p>
                  </div>
                  {expanded === course.course_id ? (
                    <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  )}
                </button>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => openEditCourse(course)}
                    className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setConfirmModal({ title: `Удалить курс «${course.title}»?`, onConfirm: () => handleDeleteCourse(course.course_id) })}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {expanded === course.course_id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30"
                  >
                    <CourseTopicsEditor
                      course={course}
                      onRefresh={loadCourses}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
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

function CourseTopicsEditor({ course, onRefresh }: { course: Course; onRefresh: () => void }) {
  const [expandedTopic, setExpandedTopic] = useState<number | null>(null);
  const [showTopicForm, setShowTopicForm] = useState(false);
  const [editingTopic, setEditingTopic] = useState<CourseTopic | null>(null);
  const [topicForm, setTopicForm] = useState({ title: '', markdown_content: '', order_index: '0' });
  const [savingTopic, setSavingTopic] = useState(false);
  const [videoForms, setVideoForms] = useState<Record<number, { title: string; video_url: string } | null>>({});
  const [savingVideo, setSavingVideo] = useState<number | null>(null);
  const [confirmModal, setConfirmModal] = useState<{ title: string; onConfirm: () => void } | null>(null);

  const openAddTopic = () => {
    setEditingTopic(null);
    setTopicForm({ title: '', markdown_content: '', order_index: String(course.topics.length) });
    setShowTopicForm(true);
  };

  const openEditTopic = (topic: CourseTopic) => {
    setEditingTopic(topic);
    setTopicForm({ title: topic.title, markdown_content: topic.markdown_content ?? '', order_index: String(topic.order_index) });
    setShowTopicForm(true);
    setExpandedTopic(topic.topic_id);
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTopic(true);
    try {
      const payload = {
        title: topicForm.title,
        markdown_content: topicForm.markdown_content || null,
        order_index: Number(topicForm.order_index),
      };
      if (editingTopic) {
        await apiClient.put(`/api/courses/topics/${editingTopic.topic_id}`, payload);
      } else {
        await apiClient.post(`/api/courses/${course.course_id}/topics`, payload);
      }
      setShowTopicForm(false);
      setEditingTopic(null);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSavingTopic(false);
    }
  };

  const handleDeleteTopic = async (topicId: number) => {
    try {
      await apiClient.delete(`/api/courses/topics/${topicId}`);
      onRefresh();
      toast.success('Тема удалена');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  const normalizeUrl = (url: string) =>
    /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;

  const handleAddVideo = async (topicId: number) => {
    const vf = videoForms[topicId];
    if (!vf?.title || !vf?.video_url) return;
    setSavingVideo(topicId);
    try {
      await apiClient.post(`/api/courses/topics/${topicId}/videos`, {
        title: vf.title,
        video_url: normalizeUrl(vf.video_url),
      });
      setVideoForms((prev) => ({ ...prev, [topicId]: null }));
      onRefresh();
      toast.success('Видео добавлено');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    } finally {
      setSavingVideo(null);
    }
  };

  const handleDeleteVideo = async (topicId: number, videoId: number) => {
    try {
      await apiClient.delete(`/api/courses/topics/${topicId}/videos/${videoId}`);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Ошибка');
    }
  };

  return (
    <div className="p-4 space-y-2">
      {course.topics.map((topic) => (
        <div key={topic.topic_id} className="rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2.5">
            <button
              onClick={() => setExpandedTopic(expandedTopic === topic.topic_id ? null : topic.topic_id)}
              className="flex items-center gap-2 flex-1 text-left min-w-0"
            >
              <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{topic.title}</span>
              {topic.videos.length > 0 && (
                <span className="text-xs text-purple-500 bg-purple-50 dark:bg-purple-900/20 px-1.5 py-0.5 rounded-full flex-shrink-0">
                  {topic.videos.length} видео
                </span>
              )}
              {expandedTopic === topic.topic_id
                ? <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 ml-auto" />
                : <ChevronRight className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 ml-auto" />}
            </button>
            <button onClick={() => openEditTopic(topic)} className="p-1.5 rounded text-slate-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors flex-shrink-0">
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setConfirmModal({ title: `Удалить тему «${topic.title}»?`, onConfirm: () => handleDeleteTopic(topic.topic_id) })} className="p-1.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex-shrink-0">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <AnimatePresence>
            {expandedTopic === topic.topic_id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="border-t border-slate-100 dark:border-slate-700 px-3 py-3 space-y-2 bg-slate-50/50 dark:bg-slate-900/20"
              >
                {topic.markdown_content && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded p-2 border border-slate-200 dark:border-slate-700 whitespace-pre-wrap">
                    {topic.markdown_content}
                  </p>
                )}

                {topic.videos.map((v) => (
                  <div key={v.video_id} className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <PlayCircle className="w-3.5 h-3.5 text-purple-500 flex-shrink-0" />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); window.open(v.video_url, '_blank', 'noopener,noreferrer'); }}
                      className="hover:underline text-purple-600 dark:text-purple-400 truncate flex-1 text-left"
                    >
                      {v.title}
                    </button>
                    <button onClick={() => setConfirmModal({ title: `Удалить видео «${v.title}»?`, onConfirm: () => handleDeleteVideo(topic.topic_id, v.video_id) })} className="p-1 rounded text-slate-400 hover:text-red-500 transition-colors flex-shrink-0">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {videoForms[topic.topic_id] ? (
                  <div className="flex gap-2 items-center">
                    <input
                      autoFocus
                      placeholder="Название видео"
                      value={videoForms[topic.topic_id]?.title ?? ''}
                      onChange={(e) => setVideoForms((prev) => ({ ...prev, [topic.topic_id]: { ...prev[topic.topic_id]!, title: e.target.value } }))}
                      className={`${inputCls} text-xs py-1.5`}
                    />
                    <input
                      placeholder="URL"
                      value={videoForms[topic.topic_id]?.video_url ?? ''}
                      onChange={(e) => setVideoForms((prev) => ({ ...prev, [topic.topic_id]: { ...prev[topic.topic_id]!, video_url: e.target.value } }))}
                      className={`${inputCls} text-xs py-1.5`}
                    />
                    <button
                      onClick={() => handleAddVideo(topic.topic_id)}
                      disabled={savingVideo === topic.topic_id}
                      className="p-1.5 rounded bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 flex-shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setVideoForms((prev) => ({ ...prev, [topic.topic_id]: null }))}
                      className="p-1.5 rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setVideoForms((prev) => ({ ...prev, [topic.topic_id]: { title: '', video_url: '' } }))}
                    className="flex items-center gap-1.5 text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 py-1"
                  >
                    <Link className="w-3.5 h-3.5" />
                    Добавить видео
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {showTopicForm ? (
        <form onSubmit={handleSaveTopic} className="p-3 bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-700 rounded-lg space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <input
                required
                autoFocus
                value={topicForm.title}
                onChange={(e) => setTopicForm({ ...topicForm, title: e.target.value })}
                placeholder="Название темы"
                className={`${inputCls} text-xs`}
              />
            </div>
            <input
              type="number"
              min="0"
              value={topicForm.order_index}
              onChange={(e) => setTopicForm({ ...topicForm, order_index: e.target.value })}
              placeholder="Порядок"
              className={`${inputCls} text-xs`}
            />
          </div>
          <textarea
            value={topicForm.markdown_content}
            onChange={(e) => setTopicForm({ ...topicForm, markdown_content: e.target.value })}
            placeholder="Содержание темы (Markdown, опционально)"
            rows={3}
            className={inputCls}
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => { setShowTopicForm(false); setEditingTopic(null); }} className={`${cancelBtnCls} text-xs py-1.5 px-3`}>
              Отмена
            </button>
            <button type="submit" disabled={savingTopic} className={`${saveBtnCls} text-xs py-1.5 px-3`}>
              {savingTopic ? 'Сохранение...' : editingTopic ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={openAddTopic}
          className="flex items-center gap-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 px-3 py-2"
        >
          <Plus className="w-4 h-4" />
          Добавить тему
        </button>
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

const cancelBtnCls =
  'px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors text-sm';

const saveBtnCls =
  'px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 transition-colors text-sm';

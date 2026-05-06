import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, ChevronDown, ChevronRight, PlayCircle, FileText } from 'lucide-react';
import { Course } from '../App';

interface CoursesListProps {
  courses: Course[];
}

export function CoursesList({ courses }: CoursesListProps) {
  const [expandedCourse, setExpandedCourse] = useState<number | null>(null);
  const [expandedTopic, setExpandedTopic] = useState<number | null>(null);

  if (courses.length === 0) {
    return (
      <div className="text-center py-12">
        <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <p className="text-slate-500 dark:text-slate-400">Нет доступных курсов</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {courses.map((course, index) => (
        <motion.div
          key={course.course_id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 rounded-lg overflow-hidden"
        >
          <button
            onClick={() => setExpandedCourse(
              expandedCourse === course.course_id ? null : course.course_id
            )}
            className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg flex items-center justify-center shadow-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-slate-800 dark:text-white mb-1">{course.title}</h3>
                {course.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">{course.description}</p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                  {course.topics.length} {course.topics.length === 1 ? 'тема' : 'темы'}
                </p>
              </div>
            </div>
            {expandedCourse === course.course_id ? (
              <ChevronDown className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            ) : (
              <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            )}
          </button>

          <AnimatePresence>
            {expandedCourse === course.course_id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50"
              >
                <div className="p-4 space-y-3">
                  {course.topics.map((topic) => (
                    <div key={topic.topic_id} className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                      <button
                        onClick={() => setExpandedTopic(
                          expandedTopic === topic.topic_id ? null : topic.topic_id
                        )}
                        className="w-full p-3 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                          <div className="text-left">
                            <p className="text-sm text-slate-800 dark:text-white">{topic.title}</p>
                            {topic.videos.length > 0 && (
                              <p className="text-xs text-slate-500 dark:text-slate-500">
                                {topic.videos.length} видео
                              </p>
                            )}
                          </div>
                        </div>
                        {expandedTopic === topic.topic_id ? (
                          <ChevronDown className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400 dark:text-slate-500" />
                        )}
                      </button>

                      <AnimatePresence>
                        {expandedTopic === topic.topic_id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="border-t border-slate-200 dark:border-slate-700 p-4"
                          >
                            {topic.markdown_content && (
                              <div className="prose prose-sm max-w-none mb-4 text-slate-600 dark:text-slate-400">
                                {topic.markdown_content.split('\n').map((line, i) => (
                                  <p key={i}>{line}</p>
                                ))}
                              </div>
                            )}

                            {topic.videos.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-xs text-slate-500 dark:text-slate-500 mb-2">Видео материалы:</p>
                                {topic.videos.map((video) => (
                                  <div
                                    key={video.video_id}
                                    className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-900/50 rounded-lg"
                                  >
                                    <PlayCircle className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                                    <span className="text-sm text-slate-700 dark:text-slate-300">{video.title}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}

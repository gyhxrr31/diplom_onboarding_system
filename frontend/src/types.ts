export type Department = {
  department_id: number;
  name: string;
  description: string | null;
};

export type Position = {
  position_id: number;
  name: string;
  description: string | null;
};

export type Employee = {
  employee_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  hire_date: string | null;
  department_id: number | null;
  position_id: number | null;
  mentor_id: number | null;
};

export type TaskCategory = {
  category_id: number;
  name: string;
  description: string | null;
};

export type OnboardingTask = {
  task_id: number;
  title: string;
  description: string | null;
  mandatory: boolean;
  category_id: number | null;
};

export type TaskStatus = "pending" | "in_progress" | "completed";

export type EmployeeTask = {
  employee_id: number;
  task_id: number;
  status: TaskStatus;
  due_date: string | null;
  completed_at: string | null;
  comment: string | null;
};

export type TopicVideo = {
  video_id: number;
  topic_id: number;
  title: string;
  video_url: string;
};

export type CourseTopic = {
  topic_id: number;
  course_id: number;
  title: string;
  markdown_content: string | null;
  order_index: number;
  videos: TopicVideo[];
};

export type Course = {
  course_id: number;
  title: string;
  description: string | null;
  topics: CourseTopic[];
};

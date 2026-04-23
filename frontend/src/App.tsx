import { FormEvent, useEffect, useMemo, useState } from "react";
import { apiFetch, clearAuthToken, getAuthToken, setAuthToken } from "./api";
import {
  Course,
  CourseTopic,
  Department,
  Employee,
  EmployeeTask,
  OnboardingTask,
  Position,
  TaskCategory,
  TaskStatus
} from "./types";

type Tab = "employees" | "tasks" | "assignments" | "employee" | "courses";

const statusLabels: Record<TaskStatus, string> = {
  pending: "Ожидает",
  in_progress: "В процессе",
  completed: "Завершено"
};

export function App() {
  const [activeTab, setActiveTab] = useState<Tab>("employees");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAuthToken()));
  const [authForm, setAuthForm] = useState({ username: "", password: "" });

  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [categories, setCategories] = useState<TaskCategory[]>([]);
  const [tasks, setTasks] = useState<OnboardingTask[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<number | null>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);

  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [employeeTasks, setEmployeeTasks] = useState<EmployeeTask[]>([]);
  const [employeeCabinetId, setEmployeeCabinetId] = useState<number | null>(null);
  const [employeeCabinetTasks, setEmployeeCabinetTasks] = useState<EmployeeTask[]>([]);

  const [employeeForm, setEmployeeForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    hire_date: "",
    department_id: "",
    position_id: "",
    mentor_id: ""
  });

  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    mandatory: true,
    category_id: ""
  });

  const [assignmentForm, setAssignmentForm] = useState({
    employee_id: "",
    task_id: "",
    due_date: "",
    comment: ""
  });

  const [courseForm, setCourseForm] = useState({ title: "", description: "" });
  const [topicForm, setTopicForm] = useState({
    title: "",
    order_index: "0",
    markdown_content: "# Новая тема\n\nВведите контент курса в Markdown."
  });
  const [videoForm, setVideoForm] = useState({ title: "", video_url: "" });

  async function loadInitialData() {
    if (!getAuthToken()) {
      setIsAuthenticated(false);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const [dep, pos, emp, cat, task, loadedCourses] = await Promise.all([
        apiFetch<Department[]>("/departments/"),
        apiFetch<Position[]>("/positions/"),
        apiFetch<Employee[]>("/employees/"),
        apiFetch<TaskCategory[]>("/task-categories/"),
        apiFetch<OnboardingTask[]>("/onboarding-tasks/"),
        apiFetch<Course[]>("/courses/")
      ]);
      setDepartments(dep);
      setPositions(pos);
      setEmployees(emp);
      setCategories(cat);
      setTasks(task);
      setCourses(loadedCourses);
      if (!selectedCourseId && loadedCourses.length > 0) {
        setSelectedCourseId(loadedCourses[0].course_id);
      }
      setSelectedEmployeeId(emp[0]?.employee_id ?? null);
      setAssignmentForm((prev) => ({
        ...prev,
        employee_id: String(emp[0]?.employee_id ?? "")
      }));
    } catch (err) {
      if (err instanceof Error && err.message.includes("401")) {
        clearAuthToken();
        setIsAuthenticated(false);
      }
      setError(err instanceof Error ? err.message : "Ошибка загрузки данных");
    } finally {
      setIsLoading(false);
    }
  }

  async function loadEmployeeTasks(employeeId: number) {
    try {
      const result = await apiFetch<EmployeeTask[]>(`/employees/${employeeId}/tasks`);
      setEmployeeTasks(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки задач");
    }
  }

  useEffect(() => {
    if (getAuthToken()) {
      void loadInitialData();
    } else {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedEmployeeId) {
      void loadEmployeeTasks(selectedEmployeeId);
    } else {
      setEmployeeTasks([]);
    }
  }, [selectedEmployeeId]);

  useEffect(() => {
    if (!employeeCabinetId) {
      setEmployeeCabinetTasks([]);
      return;
    }
    void loadEmployeeCabinetTasks(employeeCabinetId);
  }, [employeeCabinetId]);

  const taskTitleMap = useMemo(() => {
    const map = new Map<number, string>();
    tasks.forEach((task) => map.set(task.task_id, task.title));
    return map;
  }, [tasks]);

  const selectedCourse = useMemo(
    () => courses.find((course) => course.course_id === selectedCourseId) ?? null,
    [courses, selectedCourseId]
  );

  const selectedTopic = useMemo(() => {
    if (!selectedCourse || !selectedTopicId) {
      return null;
    }
    return selectedCourse.topics.find((topic) => topic.topic_id === selectedTopicId) ?? null;
  }, [selectedCourse, selectedTopicId]);

  async function submitEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await apiFetch<Employee>("/employees/", {
        method: "POST",
        body: JSON.stringify({
          ...employeeForm,
          phone: employeeForm.phone || null,
          hire_date: employeeForm.hire_date || null,
          department_id: employeeForm.department_id ? Number(employeeForm.department_id) : null,
          position_id: employeeForm.position_id ? Number(employeeForm.position_id) : null,
          mentor_id: employeeForm.mentor_id ? Number(employeeForm.mentor_id) : null
        })
      });
      setEmployeeForm({
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        hire_date: "",
        department_id: "",
        position_id: "",
        mentor_id: ""
      });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка создания сотрудника");
    }
  }

  async function submitTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await apiFetch<OnboardingTask>("/onboarding-tasks/", {
        method: "POST",
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description || null,
          mandatory: taskForm.mandatory,
          category_id: taskForm.category_id ? Number(taskForm.category_id) : null
        })
      });
      setTaskForm({ title: "", description: "", mandatory: true, category_id: "" });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка создания задачи");
    }
  }

  async function submitAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      await apiFetch<EmployeeTask>(`/employees/${assignmentForm.employee_id}/tasks`, {
        method: "POST",
        body: JSON.stringify({
          employee_id: Number(assignmentForm.employee_id),
          task_id: Number(assignmentForm.task_id),
          due_date: assignmentForm.due_date || null,
          comment: assignmentForm.comment || null,
          status: "pending"
        })
      });
      setAssignmentForm((prev) => ({ ...prev, task_id: "", due_date: "", comment: "" }));
      if (selectedEmployeeId) {
        await loadEmployeeTasks(selectedEmployeeId);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка назначения задачи");
    }
  }

  async function setTaskStatus(taskId: number, status: TaskStatus) {
    if (!selectedEmployeeId) {
      return;
    }
    try {
      await apiFetch<EmployeeTask>(`/employees/${selectedEmployeeId}/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          completed_at: status === "completed" ? new Date().toISOString() : null
        })
      });
      await loadEmployeeTasks(selectedEmployeeId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления статуса");
    }
  }

  async function loadEmployeeCabinetTasks(employeeId: number) {
    try {
      const result = await apiFetch<EmployeeTask[]>(`/employees/${employeeId}/tasks`);
      setEmployeeCabinetTasks(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка загрузки задач сотрудника");
    }
  }

  async function updateCabinetTask(task: EmployeeTask, updates: Partial<EmployeeTask>) {
    try {
      const nextStatus = updates.status ?? task.status;
      const payload = {
        status: nextStatus,
        due_date: updates.due_date ?? task.due_date,
        comment: updates.comment ?? task.comment,
        completed_at:
          nextStatus === "completed"
            ? task.completed_at ?? new Date().toISOString()
            : null
      };

      await apiFetch<EmployeeTask>(`/employees/${task.employee_id}/tasks/${task.task_id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });

      await loadEmployeeCabinetTasks(task.employee_id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления задачи сотрудника");
    }
  }

  async function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    try {
      const response = await apiFetch<{ access_token: string; token_type: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(authForm)
      });
      setAuthToken(response.access_token);
      setIsAuthenticated(true);
      setAuthForm({ username: "", password: "" });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка авторизации");
    }
  }

  async function submitCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      await apiFetch<Course>("/courses/", {
        method: "POST",
        body: JSON.stringify({
          title: courseForm.title,
          description: courseForm.description || null
        })
      });
      setCourseForm({ title: "", description: "" });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка создания курса");
    }
  }

  async function submitTopic(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedCourseId) {
      setError("Сначала выберите курс");
      return;
    }
    try {
      await apiFetch<CourseTopic>(`/courses/${selectedCourseId}/topics`, {
        method: "POST",
        body: JSON.stringify({
          title: topicForm.title,
          order_index: Number(topicForm.order_index || 0),
          markdown_content: topicForm.markdown_content || null
        })
      });
      setTopicForm({
        title: "",
        order_index: "0",
        markdown_content: "# Новая тема\n\nВведите контент курса в Markdown."
      });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка создания темы");
    }
  }

  async function updateTopicContent(topic: CourseTopic, markdownContent: string) {
    try {
      await apiFetch<CourseTopic>(`/courses/topics/${topic.topic_id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: topic.title,
          order_index: topic.order_index,
          markdown_content: markdownContent
        })
      });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка обновления темы");
    }
  }

  async function submitTopicVideo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTopicId) {
      setError("Сначала выберите тему");
      return;
    }
    try {
      await apiFetch(`/courses/topics/${selectedTopicId}/videos`, {
        method: "POST",
        body: JSON.stringify(videoForm)
      });
      setVideoForm({ title: "", video_url: "" });
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка добавления видео");
    }
  }

  function logout() {
    clearAuthToken();
    setIsAuthenticated(false);
    setEmployees([]);
    setTasks([]);
    setEmployeeTasks([]);
    setDepartments([]);
    setPositions([]);
    setCategories([]);
  }

  if (isLoading) {
    return <main className="container">Загрузка...</main>;
  }

  if (!isAuthenticated) {
    return (
      <main className="container auth-layout">
        <article className="card auth-card">
          <h1>Вход в onboarding-систему</h1>
          <form onSubmit={submitLogin} className="form">
            <input
              required
              placeholder="Логин"
              value={authForm.username}
              onChange={(e) => setAuthForm((prev) => ({ ...prev, username: e.target.value }))}
            />
            <input
              required
              type="password"
              placeholder="Пароль"
              value={authForm.password}
              onChange={(e) => setAuthForm((prev) => ({ ...prev, password: e.target.value }))}
            />
            <button type="submit">Войти</button>
          </form>
          {error && <div className="error">{error}</div>}
        </article>
      </main>
    );
  }

  return (
    <main className="container">
      <header className="header">
        <h1>Onboarding Dashboard</h1>
        <p>Управление сотрудниками, задачами и прогрессом адаптации</p>
        <button type="button" className="logout-button" onClick={logout}>
          Выйти
        </button>
      </header>

      {error && <div className="error">{error}</div>}

      <nav className="tabs">
        <button className={activeTab === "employees" ? "active" : ""} onClick={() => setActiveTab("employees")}>
          Сотрудники
        </button>
        <button className={activeTab === "tasks" ? "active" : ""} onClick={() => setActiveTab("tasks")}>
          Шаблоны задач
        </button>
        <button className={activeTab === "assignments" ? "active" : ""} onClick={() => setActiveTab("assignments")}>
          Назначения
        </button>
        <button className={activeTab === "employee" ? "active" : ""} onClick={() => setActiveTab("employee")}>
          Кабинет сотрудника
        </button>
        <button className={activeTab === "courses" ? "active" : ""} onClick={() => setActiveTab("courses")}>
          Курсы
        </button>
      </nav>

      {activeTab === "employees" && (
        <section className="grid">
          <article className="card">
            <h2>Добавить сотрудника</h2>
            <form onSubmit={submitEmployee} className="form">
              <input
                required
                placeholder="Имя"
                value={employeeForm.first_name}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, first_name: e.target.value }))}
              />
              <input
                required
                placeholder="Фамилия"
                value={employeeForm.last_name}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, last_name: e.target.value }))}
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={employeeForm.email}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, email: e.target.value }))}
              />
              <input
                placeholder="Телефон"
                value={employeeForm.phone}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, phone: e.target.value }))}
              />
              <input
                type="date"
                value={employeeForm.hire_date}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, hire_date: e.target.value }))}
              />
              <select
                value={employeeForm.department_id}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, department_id: e.target.value }))}
              >
                <option value="">Подразделение</option>
                {departments.map((department) => (
                  <option key={department.department_id} value={department.department_id}>
                    {department.name}
                  </option>
                ))}
              </select>
              <select
                value={employeeForm.position_id}
                onChange={(e) => setEmployeeForm((p) => ({ ...p, position_id: e.target.value }))}
              >
                <option value="">Должность</option>
                {positions.map((position) => (
                  <option key={position.position_id} value={position.position_id}>
                    {position.name}
                  </option>
                ))}
              </select>
              <button type="submit">Создать сотрудника</button>
            </form>
          </article>

          <article className="card">
            <h2>Список сотрудников</h2>
            <div className="list">
              {employees.map((employee) => (
                <div key={employee.employee_id} className="list-item">
                  <strong>
                    {employee.first_name} {employee.last_name}
                  </strong>
                  <span>{employee.email}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {activeTab === "tasks" && (
        <section className="grid">
          <article className="card">
            <h2>Создать шаблон задачи</h2>
            <form onSubmit={submitTask} className="form">
              <input
                required
                placeholder="Название задачи"
                value={taskForm.title}
                onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
              />
              <textarea
                placeholder="Описание"
                value={taskForm.description}
                onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
              />
              <select
                value={taskForm.category_id}
                onChange={(e) => setTaskForm((p) => ({ ...p, category_id: e.target.value }))}
              >
                <option value="">Категория</option>
                {categories.map((category) => (
                  <option key={category.category_id} value={category.category_id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={taskForm.mandatory}
                  onChange={(e) => setTaskForm((p) => ({ ...p, mandatory: e.target.checked }))}
                />
                Обязательная задача
              </label>
              <button type="submit">Создать задачу</button>
            </form>
          </article>

          <article className="card">
            <h2>Каталог задач</h2>
            <div className="list">
              {tasks.map((task) => (
                <div key={task.task_id} className="list-item">
                  <strong>{task.title}</strong>
                  <span>{task.description || "Без описания"}</span>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {activeTab === "assignments" && (
        <section className="grid">
          <article className="card">
            <h2>Назначить задачу сотруднику</h2>
            <form onSubmit={submitAssignment} className="form">
              <select
                required
                value={assignmentForm.employee_id}
                onChange={(e) => {
                  const nextValue = e.target.value;
                  setAssignmentForm((p) => ({ ...p, employee_id: nextValue }));
                  setSelectedEmployeeId(nextValue ? Number(nextValue) : null);
                }}
              >
                <option value="">Сотрудник</option>
                {employees.map((employee) => (
                  <option key={employee.employee_id} value={employee.employee_id}>
                    {employee.first_name} {employee.last_name}
                  </option>
                ))}
              </select>
              <select
                required
                value={assignmentForm.task_id}
                onChange={(e) => setAssignmentForm((p) => ({ ...p, task_id: e.target.value }))}
              >
                <option value="">Задача</option>
                {tasks.map((task) => (
                  <option key={task.task_id} value={task.task_id}>
                    {task.title}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={assignmentForm.due_date}
                onChange={(e) => setAssignmentForm((p) => ({ ...p, due_date: e.target.value }))}
              />
              <textarea
                placeholder="Комментарий"
                value={assignmentForm.comment}
                onChange={(e) => setAssignmentForm((p) => ({ ...p, comment: e.target.value }))}
              />
              <button type="submit">Назначить задачу</button>
            </form>
          </article>

          <article className="card">
            <h2>Прогресс сотрудника</h2>
            <div className="list">
              {employeeTasks.map((employeeTask) => (
                <div key={`${employeeTask.employee_id}-${employeeTask.task_id}`} className="list-item">
                  <strong>{taskTitleMap.get(employeeTask.task_id) || `Задача #${employeeTask.task_id}`}</strong>
                  <span>Статус: {statusLabels[employeeTask.status]}</span>
                  <div className="actions">
                    <button type="button" onClick={() => setTaskStatus(employeeTask.task_id, "pending")}>
                      Ожидает
                    </button>
                    <button type="button" onClick={() => setTaskStatus(employeeTask.task_id, "in_progress")}>
                      В процессе
                    </button>
                    <button type="button" onClick={() => setTaskStatus(employeeTask.task_id, "completed")}>
                      Выполнено
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {activeTab === "employee" && (
        <section className="grid">
          <article className="card">
            <h2>Мои задачи</h2>
            <div className="form">
              <select
                value={employeeCabinetId ?? ""}
                onChange={(e) => setEmployeeCabinetId(e.target.value ? Number(e.target.value) : null)}
              >
                <option value="">Выберите сотрудника</option>
                {employees.map((employee) => (
                  <option key={employee.employee_id} value={employee.employee_id}>
                    {employee.first_name} {employee.last_name}
                  </option>
                ))}
              </select>
            </div>
          </article>

          <article className="card">
            <h2>Действия сотрудника</h2>
            <div className="list">
              {employeeCabinetTasks.map((task) => (
                <div key={`${task.employee_id}-${task.task_id}`} className="list-item">
                  <strong>{taskTitleMap.get(task.task_id) || `Задача #${task.task_id}`}</strong>
                  <span>Текущий статус: {statusLabels[task.status]}</span>
                  <div className="actions">
                    <button type="button" onClick={() => updateCabinetTask(task, { status: "pending" })}>
                      Ожидает
                    </button>
                    <button type="button" onClick={() => updateCabinetTask(task, { status: "in_progress" })}>
                      В процессе
                    </button>
                    <button type="button" onClick={() => updateCabinetTask(task, { status: "completed" })}>
                      Выполнено
                    </button>
                  </div>
                  <div className="task-comment">
                    <textarea
                      defaultValue={task.comment ?? ""}
                      placeholder="Комментарий для HR"
                      onBlur={(e) => {
                        const value = e.target.value.trim();
                        if ((task.comment ?? "") !== value) {
                          void updateCabinetTask(task, { comment: value || null });
                        }
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}

      {activeTab === "courses" && (
        <section className="grid">
          <article className="card">
            <h2>Создать курс</h2>
            <form className="form" onSubmit={submitCourse}>
              <input
                required
                placeholder="Название курса"
                value={courseForm.title}
                onChange={(e) => setCourseForm((prev) => ({ ...prev, title: e.target.value }))}
              />
              <textarea
                placeholder="Описание курса"
                value={courseForm.description}
                onChange={(e) => setCourseForm((prev) => ({ ...prev, description: e.target.value }))}
              />
              <button type="submit">Создать курс</button>
            </form>
          </article>

          <article className="card">
            <h2>Курсы</h2>
            <select
              value={selectedCourseId ?? ""}
              onChange={(e) => {
                const courseId = e.target.value ? Number(e.target.value) : null;
                setSelectedCourseId(courseId);
                setSelectedTopicId(null);
              }}
            >
              <option value="">Выберите курс</option>
              {courses.map((course) => (
                <option key={course.course_id} value={course.course_id}>
                  {course.title}
                </option>
              ))}
            </select>
            <div className="list">
              {courses.map((course) => (
                <div key={course.course_id} className="list-item">
                  <strong>{course.title}</strong>
                  <span>{course.description || "Без описания"}</span>
                </div>
              ))}
            </div>
          </article>

          <article className="card">
            <h2>Добавить тему</h2>
            <form className="form" onSubmit={submitTopic}>
              <input
                required
                placeholder="Название темы"
                value={topicForm.title}
                onChange={(e) => setTopicForm((prev) => ({ ...prev, title: e.target.value }))}
              />
              <input
                type="number"
                placeholder="Порядок"
                value={topicForm.order_index}
                onChange={(e) => setTopicForm((prev) => ({ ...prev, order_index: e.target.value }))}
              />
              <textarea
                value={topicForm.markdown_content}
                onChange={(e) => setTopicForm((prev) => ({ ...prev, markdown_content: e.target.value }))}
              />
              <button type="submit">Добавить тему в курс</button>
            </form>
          </article>

          <article className="card">
            <h2>Темы курса</h2>
            <div className="list">
              {(selectedCourse?.topics ?? [])
                .sort((a, b) => a.order_index - b.order_index)
                .map((topic) => (
                  <div key={topic.topic_id} className="list-item">
                    <strong>{topic.title}</strong>
                    <span>Порядок: {topic.order_index}</span>
                    <button type="button" onClick={() => setSelectedTopicId(topic.topic_id)}>
                      Редактировать тему
                    </button>
                  </div>
                ))}
            </div>
          </article>

          <article className="card markdown-card">
            <h2>Markdown редактор темы</h2>
            {selectedTopic ? (
              <div className="markdown-layout">
                <textarea
                  className="markdown-editor"
                  value={selectedTopic.markdown_content ?? ""}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCourses((prev) =>
                      prev.map((course) =>
                        course.course_id !== selectedTopic.course_id
                          ? course
                          : {
                              ...course,
                              topics: course.topics.map((topic) =>
                                topic.topic_id === selectedTopic.topic_id
                                  ? { ...topic, markdown_content: next }
                                  : topic
                              )
                            }
                      )
                    );
                  }}
                  onBlur={(e) => {
                    void updateTopicContent(selectedTopic, e.target.value);
                  }}
                />
                <div
                  className="markdown-preview"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(selectedTopic.markdown_content ?? "")
                  }}
                />
              </div>
            ) : (
              <p>Выберите тему справа, чтобы редактировать контент.</p>
            )}
          </article>

          <article className="card">
            <h2>Видео к теме</h2>
            <form className="form" onSubmit={submitTopicVideo}>
              <input
                required
                placeholder="Название видео"
                value={videoForm.title}
                onChange={(e) => setVideoForm((prev) => ({ ...prev, title: e.target.value }))}
              />
              <input
                required
                type="url"
                placeholder="https://..."
                value={videoForm.video_url}
                onChange={(e) => setVideoForm((prev) => ({ ...prev, video_url: e.target.value }))}
              />
              <button type="submit">Прикрепить видео</button>
            </form>

            <div className="list">
              {(selectedTopic?.videos ?? []).map((video) => (
                <div key={video.video_id} className="list-item">
                  <strong>{video.title}</strong>
                  <a href={video.video_url} target="_blank" rel="noreferrer">
                    {video.video_url}
                  </a>
                </div>
              ))}
            </div>
          </article>
        </section>
      )}
    </main>
  );
}

function renderMarkdown(input: string): string {
  const escaped = input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  return escaped
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>")
    .replace(/\*\*(.*?)\*\*/gim, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/gim, "<em>$1</em>")
    .replace(/`([^`]+)`/gim, "<code>$1</code>")
    .replace(/^\- (.*$)/gim, "<li>$1</li>")
    .replace(/(<li>.*<\/li>)/gims, "<ul>$1</ul>")
    .replace(/\n/g, "<br />");
}

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ApiError, apiRequest } from "./api";
import type { Category, PaginatedTasks, Task, TaskPriority, TaskStatus, User } from "./types";

const statusOptions: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];
const priorityOptions: TaskPriority[] = ["LOW", "MEDIUM", "HIGH"];

const statusLabel: Record<TaskStatus, string> = {
  TODO: "待办",
  IN_PROGRESS: "进行中",
  DONE: "已完成"
};

const priorityLabel: Record<TaskPriority, string> = {
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高"
};

const loginFormSchema = z.object({
  email: z.string().email("请输入正确邮箱"),
  password: z.string().min(1, "请输入密码")
});

const registerFormSchema = z.object({
  email: z.string().email("请输入正确邮箱"),
  password: z.string().min(8, "密码至少 8 位"),
  name: z.string().trim().min(1, "请输入昵称").max(50, "昵称不能超过 50 个字符")
});

const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "请输入分类名称").max(50, "分类名称不能超过 50 个字符"),
  color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "请输入十六进制颜色")
});

const taskFormSchema = z.object({
  title: z.string().trim().min(1, "请输入任务标题").max(100, "任务标题不能超过 100 个字符"),
  description: z.string().max(1000, "描述不能超过 1000 个字符").optional(),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]),
  categoryId: z.string().optional(),
  dueDate: z.string().optional()
});

type LoginFormValues = z.infer<typeof loginFormSchema>;
type RegisterFormValues = z.infer<typeof registerFormSchema>;
type CategoryFormValues = z.infer<typeof categoryFormSchema>;
type TaskFormValues = z.infer<typeof taskFormSchema>;

function getInitialPath() {
  const path = window.location.pathname;
  return path === "/register" || path === "/tasks" ? path : "/login";
}

function getErrorMessage(error: unknown) {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }

  return "操作失败";
}

function toDateTimeLocal(value: string | null) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function toApiDateTime(value: string | undefined) {
  if (!value) {
    return null;
  }

  return new Date(value).toISOString();
}

function getNextStatus(status: TaskStatus) {
  const index = statusOptions.indexOf(status);
  return statusOptions[(index + 1) % statusOptions.length];
}

export default function App() {
  const [path, setPath] = useState(getInitialPath);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const navigate = (nextPath: string) => {
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
  };

  useEffect(() => {
    const handlePopState = () => setPath(getInitialPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      /**
       * 401 表示后端认为当前请求未登录或登录已过期。
       *
       * 学习重点：
       * - 前端不要自己判断 token 是否有效。
       * - 以后端返回的 401 为准，清空用户状态并回到登录页。
       */
      setUser(null);
      navigate("/login");
    };

    window.addEventListener("api:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("api:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    apiRequest<{ user: User }>("/api/auth/me")
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setAuthLoading(false));
  }, []);

  const handleLogout = async () => {
    await apiRequest<{ message: string }>("/api/auth/logout", {
      method: "POST"
    });
    setUser(null);
    navigate("/login");
  };

  if (authLoading) {
    return <FullPageMessage text="正在检查登录状态..." />;
  }

  if (path === "/register") {
    return <RegisterPage navigate={navigate} onLoggedIn={setUser} />;
  }

  if (path === "/tasks") {
    if (!user) {
      return <LoginPage navigate={navigate} onLoggedIn={setUser} />;
    }

    return <TasksPage user={user} onLogout={handleLogout} />;
  }

  return <LoginPage navigate={navigate} onLoggedIn={setUser} />;
}

function FullPageMessage({ text }: { text: string }) {
  return (
    <main className="shell center-shell">
      <section className="card">
        <p>{text}</p>
      </section>
    </main>
  );
}

function LoginPage({
  navigate,
  onLoggedIn
}: {
  navigate: (path: string) => void;
  onLoggedIn: (user: User) => void;
}) {
  const [error, setError] = useState("");
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: ""
    }
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError("");
    try {
      const data = await apiRequest<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: values
      });
      onLoggedIn(data.user);
      navigate("/tasks");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  });

  return (
    <main className="shell center-shell">
      <section className="card auth-card">
        <p className="eyebrow">My Todo</p>
        <h1>登录</h1>
        <p className="muted">使用 HttpOnly Cookie 保存登录态。</p>
        <form className="form" onSubmit={onSubmit}>
          <label>
            邮箱
            <input type="email" {...form.register("email")} />
            <span className="field-error">{form.formState.errors.email?.message}</span>
          </label>
          <label>
            密码
            <input type="password" {...form.register("password")} />
            <span className="field-error">{form.formState.errors.password?.message}</span>
          </label>
          {error && <p className="alert">{error}</p>}
          <button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "登录中..." : "登录"}
          </button>
        </form>
        <button className="link-button" type="button" onClick={() => navigate("/register")}>
          还没有账号？去注册
        </button>
      </section>
    </main>
  );
}

function RegisterPage({
  navigate,
  onLoggedIn
}: {
  navigate: (path: string) => void;
  onLoggedIn: (user: User) => void;
}) {
  const [error, setError] = useState("");
  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      email: "",
      password: "",
      name: ""
    }
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setError("");
    try {
      await apiRequest<{ user: User }>("/api/auth/register", {
        method: "POST",
        body: values
      });
      const loginData = await apiRequest<{ user: User }>("/api/auth/login", {
        method: "POST",
        body: {
          email: values.email,
          password: values.password
        }
      });
      onLoggedIn(loginData.user);
      navigate("/tasks");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  });

  return (
    <main className="shell center-shell">
      <section className="card auth-card">
        <p className="eyebrow">My Todo</p>
        <h1>注册</h1>
        <p className="muted">注册后自动登录，进入任务页。</p>
        <form className="form" onSubmit={onSubmit}>
          <label>
            昵称
            <input {...form.register("name")} />
            <span className="field-error">{form.formState.errors.name?.message}</span>
          </label>
          <label>
            邮箱
            <input type="email" {...form.register("email")} />
            <span className="field-error">{form.formState.errors.email?.message}</span>
          </label>
          <label>
            密码
            <input type="password" {...form.register("password")} />
            <span className="field-error">{form.formState.errors.password?.message}</span>
          </label>
          {error && <p className="alert">{error}</p>}
          <button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "注册中..." : "注册并登录"}
          </button>
        </form>
        <button className="link-button" type="button" onClick={() => navigate("/login")}>
          已有账号？去登录
        </button>
      </section>
    </main>
  );
}

function TasksPage({ user, onLogout }: { user: User; onLogout: () => Promise<void> }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / pageSize)), [pageSize, total]);

  const loadCategories = async () => {
    const data = await apiRequest<{ items: Category[] }>("/api/categories");
    setCategories(data.items);
  };

  const loadTasks = async () => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize)
    });

    if (q.trim()) {
      params.set("q", q.trim());
    }

    if (status) {
      params.set("status", status);
    }

    if (categoryId) {
      params.set("categoryId", categoryId);
    }

    const data = await apiRequest<PaginatedTasks>(`/api/tasks?${params.toString()}`);
    setTasks(data.items);
    setTotal(data.total);
  };

  const refreshAll = async () => {
    setError("");
    try {
      await Promise.all([loadCategories(), loadTasks()]);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  };

  useEffect(() => {
    refreshAll();
    // 页面筛选条件变化时刷新任务；分类列表不会频繁变动，但并行刷新能保持简单。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, status, categoryId]);

  const handleSearch = async () => {
    setPage(1);
    await loadTasks();
  };

  const handleToggleStatus = async (task: Task) => {
    await apiRequest<{ task: Task }>(`/api/tasks/${task.id}`, {
      method: "PATCH",
      body: {
        status: getNextStatus(task.status)
      }
    });
    await loadTasks();
  };

  const handleDeleteTask = async (task: Task) => {
    if (!window.confirm(`确认删除任务「${task.title}」吗？`)) {
      return;
    }

    await apiRequest<void>(`/api/tasks/${task.id}`, {
      method: "DELETE"
    });
    setMessage("任务已删除");
    await loadTasks();
  };

  const handleDeleteCategory = async (category: Category) => {
    if (!window.confirm(`确认删除分类「${category.name}」吗？任务不会被删除。`)) {
      return;
    }

    await apiRequest<void>(`/api/categories/${category.id}`, {
      method: "DELETE"
    });
    setMessage("分类已删除，关联任务已取消分类");
    setEditingCategory(null);
    await refreshAll();
  };

  return (
    <main className="shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">后端学习项目</p>
          <h1>任务管理</h1>
          <p className="muted">当前用户：{user.name ?? user.email}</p>
        </div>
        <button className="secondary" type="button" onClick={onLogout}>
          退出登录
        </button>
      </header>

      {message && <p className="success">{message}</p>}
      {error && <p className="alert">{error}</p>}

      <section className="grid">
        <TaskForm
          categories={categories}
          editingTask={editingTask}
          onCancel={() => setEditingTask(null)}
          onSaved={async () => {
            setEditingTask(null);
            setMessage("任务已保存");
            await loadTasks();
          }}
        />

        <CategoryPanel
          categories={categories}
          editingCategory={editingCategory}
          onEdit={setEditingCategory}
          onDelete={handleDeleteCategory}
          onCancelEdit={() => setEditingCategory(null)}
          onSaved={async () => {
            setEditingCategory(null);
            setMessage("分类已保存");
            await refreshAll();
          }}
        />
      </section>

      <section className="card">
        <div className="section-heading">
          <div>
            <h2>任务列表</h2>
            <p className="muted">支持关键词、状态、分类筛选和分页。</p>
          </div>
        </div>

        <div className="filters">
          <input
            placeholder="搜索标题或描述"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">全部状态</option>
            {statusOptions.map((item) => (
              <option key={item} value={item}>
                {statusLabel[item]}
              </option>
            ))}
          </select>
          <select
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value);
              setPage(1);
            }}
          >
            <option value="">全部分类</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <button type="button" onClick={handleSearch}>
            搜索
          </button>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <p className="empty">暂无任务</p>
          ) : (
            tasks.map((task) => (
              <article key={task.id} className="task-item">
                <div className="task-main">
                  <div className="task-title-row">
                    <h3>{task.title}</h3>
                    <span className={`badge status-${task.status.toLowerCase()}`}>
                      {statusLabel[task.status]}
                    </span>
                    <span className="badge">{priorityLabel[task.priority]}优先级</span>
                  </div>
                  {task.description && <p>{task.description}</p>}
                  <div className="task-meta">
                    {task.category && (
                      <span style={{ borderColor: task.category.color }}>{task.category.name}</span>
                    )}
                    {task.dueDate && <span>截止：{new Date(task.dueDate).toLocaleString()}</span>}
                    <span>创建：{new Date(task.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="task-actions">
                  <button className="secondary" type="button" onClick={() => handleToggleStatus(task)}>
                    切换状态
                  </button>
                  <button className="secondary" type="button" onClick={() => setEditingTask(task)}>
                    编辑
                  </button>
                  <button className="danger" type="button" onClick={() => handleDeleteTask(task)}>
                    删除
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="pagination">
          <button
            className="secondary"
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            上一页
          </button>
          <span>
            第 {page} / {totalPages} 页，共 {total} 条
          </span>
          <button
            className="secondary"
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            下一页
          </button>
        </div>
      </section>
    </main>
  );
}

function TaskForm({
  categories,
  editingTask,
  onCancel,
  onSaved
}: {
  categories: Category[];
  editingTask: Task | null;
  onCancel: () => void;
  onSaved: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: "",
      description: "",
      status: "TODO",
      priority: "MEDIUM",
      categoryId: "",
      dueDate: ""
    }
  });

  useEffect(() => {
    if (editingTask) {
      form.reset({
        title: editingTask.title,
        description: editingTask.description ?? "",
        status: editingTask.status,
        priority: editingTask.priority,
        categoryId: editingTask.categoryId ?? "",
        dueDate: toDateTimeLocal(editingTask.dueDate)
      });
    } else {
      form.reset({
        title: "",
        description: "",
        status: "TODO",
        priority: "MEDIUM",
        categoryId: "",
        dueDate: ""
      });
    }
  }, [editingTask, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    setError("");
    try {
      const payload = {
        title: values.title,
        description: values.description?.trim() ? values.description.trim() : null,
        status: values.status,
        priority: values.priority,
        categoryId: values.categoryId ? values.categoryId : null,
        dueDate: toApiDateTime(values.dueDate)
      };

      await apiRequest<{ task: Task }>(editingTask ? `/api/tasks/${editingTask.id}` : "/api/tasks", {
        method: editingTask ? "PATCH" : "POST",
        body: payload
      });

      await onSaved();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  });

  return (
    <section className="card">
      <div className="section-heading">
        <div>
          <h2>{editingTask ? "编辑任务" : "创建任务"}</h2>
          <p className="muted">表单由 React Hook Form + Zod 校验。</p>
        </div>
        {editingTask && (
          <button className="secondary" type="button" onClick={onCancel}>
            取消编辑
          </button>
        )}
      </div>
      <form className="form" onSubmit={onSubmit}>
        <label>
          标题
          <input {...form.register("title")} />
          <span className="field-error">{form.formState.errors.title?.message}</span>
        </label>
        <label>
          描述
          <textarea rows={4} {...form.register("description")} />
          <span className="field-error">{form.formState.errors.description?.message}</span>
        </label>
        <div className="form-row">
          <label>
            状态
            <select {...form.register("status")}>
              {statusOptions.map((item) => (
                <option key={item} value={item}>
                  {statusLabel[item]}
                </option>
              ))}
            </select>
          </label>
          <label>
            优先级
            <select {...form.register("priority")}>
              {priorityOptions.map((item) => (
                <option key={item} value={item}>
                  {priorityLabel[item]}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-row">
          <label>
            分类
            <select {...form.register("categoryId")}>
              <option value="">不设置分类</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            截止时间
            <input type="datetime-local" {...form.register("dueDate")} />
          </label>
        </div>
        {error && <p className="alert">{error}</p>}
        <button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "保存中..." : editingTask ? "保存修改" : "创建任务"}
        </button>
      </form>
    </section>
  );
}

function CategoryPanel({
  categories,
  editingCategory,
  onEdit,
  onDelete,
  onCancelEdit,
  onSaved
}: {
  categories: Category[];
  editingCategory: Category | null;
  onEdit: (category: Category) => void;
  onDelete: (category: Category) => Promise<void>;
  onCancelEdit: () => void;
  onSaved: () => Promise<void>;
}) {
  const [error, setError] = useState("");
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: "",
      color: "#64748b"
    }
  });

  useEffect(() => {
    if (editingCategory) {
      form.reset({
        name: editingCategory.name,
        color: editingCategory.color
      });
    } else {
      form.reset({
        name: "",
        color: "#64748b"
      });
    }
  }, [editingCategory, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    setError("");
    try {
      await apiRequest<{ category: Category }>(
        editingCategory ? `/api/categories/${editingCategory.id}` : "/api/categories",
        {
          method: editingCategory ? "PATCH" : "POST",
          body: values
        }
      );
      await onSaved();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  });

  return (
    <section className="card">
      <div className="section-heading">
        <div>
          <h2>{editingCategory ? "编辑分类" : "分类管理"}</h2>
          <p className="muted">删除分类不会删除任务。</p>
        </div>
        {editingCategory && (
          <button className="secondary" type="button" onClick={onCancelEdit}>
            取消
          </button>
        )}
      </div>
      <form className="form" onSubmit={onSubmit}>
        <label>
          分类名称
          <input {...form.register("name")} />
          <span className="field-error">{form.formState.errors.name?.message}</span>
        </label>
        <label>
          颜色
          <input type="color" {...form.register("color")} />
          <span className="field-error">{form.formState.errors.color?.message}</span>
        </label>
        {error && <p className="alert">{error}</p>}
        <button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "保存中..." : editingCategory ? "保存分类" : "创建分类"}
        </button>
      </form>

      <div className="category-list">
        {categories.length === 0 ? (
          <p className="empty">暂无分类</p>
        ) : (
          categories.map((category) => (
            <div key={category.id} className="category-item">
              <span className="color-dot" style={{ backgroundColor: category.color }} />
              <div>
                <strong>{category.name}</strong>
                <p className="muted">{category._count?.tasks ?? 0} 个任务</p>
              </div>
              <div className="category-actions">
                <button className="secondary" type="button" onClick={() => onEdit(category)}>
                  编辑
                </button>
                <button className="danger" type="button" onClick={() => onDelete(category)}>
                  删除
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

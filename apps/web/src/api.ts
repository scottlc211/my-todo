const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3002";

type ApiRequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}) {
  const headers = new Headers(options.headers);

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  /**
   * credentials: "include" 是前后端 Cookie 认证的关键。
   *
   * 学习重点：
   * - 登录后 token 存在 HttpOnly Cookie 中。
   * - 前端 JS 读不到 token，但浏览器可以在请求时自动带上 Cookie。
   */
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => undefined);

  if (!response.ok) {
    if (response.status === 401) {
      window.dispatchEvent(new CustomEvent("api:unauthorized"));
    }

    throw new ApiError(data?.message ?? "请求失败", response.status, data?.errors);
  }

  return data as T;
}

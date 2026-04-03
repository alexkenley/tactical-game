import type { ApiResponse, Todo, User } from "../types";

const BASE_URL = "/api";

async function request<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export const userService = {
  getAll: () => request<User[]>("/users"),
  getById: (id: string) => request<User>(`/users/${id}`),
  create: (user: Omit<User, "id" | "createdAt">) =>
    request<User>("/users", {
      method: "POST",
      body: JSON.stringify(user),
    }),
};

export const todoService = {
  getAll: () => request<Todo[]>("/todos"),
  getById: (id: string) => request<Todo>(`/todos/${id}`),
  create: (todo: Omit<Todo, "id">) =>
    request<Todo>("/todos", {
      method: "POST",
      body: JSON.stringify(todo),
    }),
  toggle: (id: string) =>
    request<Todo>(`/todos/${id}/toggle`, { method: "PATCH" }),
  delete: (id: string) =>
    request<void>(`/todos/${id}`, { method: "DELETE" }),
};

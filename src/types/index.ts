export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user" | "guest";
  createdAt: Date;
}

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  assignee?: User;
  dueDate?: Date;
  tags: string[];
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message: string;
}

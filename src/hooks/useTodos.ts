import { useCallback, useEffect, useState } from "react";
import type { Todo } from "../types";
import { todoService } from "../services/api";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = useCallback(async () => {
    try {
      setLoading(true);
      const response = await todoService.getAll();
      setTodos(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch todos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const addTodo = async (title: string, tags: string[] = []) => {
    const response = await todoService.create({ title, completed: false, tags });
    setTodos((prev) => [...prev, response.data]);
  };

  const toggleTodo = async (id: string) => {
    const response = await todoService.toggle(id);
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? response.data : t))
    );
  };

  const deleteTodo = async (id: string) => {
    await todoService.delete(id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  return { todos, loading, error, addTodo, toggleTodo, deleteTodo, refresh: fetchTodos };
}

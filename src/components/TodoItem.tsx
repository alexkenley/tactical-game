import type { Todo } from "../types";
import { formatDate } from "../utils/helpers";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <div className={`todo-item ${todo.completed ? "completed" : ""}`}>
      <label className="todo-checkbox">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
        />
        <span className="todo-title">{todo.title}</span>
      </label>

      <div className="todo-meta">
        {todo.dueDate && (
          <span className="todo-due">Due: {formatDate(todo.dueDate)}</span>
        )}
        {todo.tags.length > 0 && (
          <div className="todo-tags">
            {todo.tags.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
      </div>

      <button className="todo-delete" onClick={() => onDelete(todo.id)}>
        Delete
      </button>
    </div>
  );
}

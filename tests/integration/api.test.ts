import { describe, expect, it, vi } from "vitest";
import { todoService } from "../../src/services/api";

describe("todoService", () => {
  it("fetches all todos", async () => {
    const mockTodos = [{ id: "1", title: "Test", completed: false, tags: [] }];

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ data: mockTodos, status: 200, message: "ok" }),
    });

    const result = await todoService.getAll();
    expect(result.data).toEqual(mockTodos);
    expect(fetch).toHaveBeenCalledWith("/api/todos", expect.any(Object));
  });
});

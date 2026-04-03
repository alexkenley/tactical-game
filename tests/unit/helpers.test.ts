import { describe, expect, it } from "vitest";
import { clamp, groupBy } from "../../src/utils/helpers";

describe("clamp", () => {
  it("returns value when within range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it("clamps to min", () => {
    expect(clamp(-1, 0, 10)).toBe(0);
  });

  it("clamps to max", () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe("groupBy", () => {
  it("groups items by key", () => {
    const items = [
      { category: "a", value: 1 },
      { category: "b", value: 2 },
      { category: "a", value: 3 },
    ];
    const result = groupBy(items, "category");
    expect(result["a"]).toHaveLength(2);
    expect(result["b"]).toHaveLength(1);
  });
});

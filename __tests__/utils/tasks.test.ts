import { getCurrentTask } from "@/utils/tasks";
import { TaskItem } from "@/types/data";

const task = (id: string, completed = false): TaskItem => ({ id, title: `Task ${id}`, completed });

describe("getCurrentTask", () => {
  it("returns undefined when there are no tasks", () => {
    expect(getCurrentTask([])).toBeUndefined();
  });

  it("returns the first task when none are done", () => {
    expect(getCurrentTask([task("a"), task("b")])?.id).toBe("a");
  });

  it("skips completed tasks", () => {
    expect(getCurrentTask([task("a", true), task("b"), task("c")])?.id).toBe("b");
  });

  it("returns undefined when every task is done", () => {
    expect(getCurrentTask([task("a", true), task("b", true)])).toBeUndefined();
  });
});

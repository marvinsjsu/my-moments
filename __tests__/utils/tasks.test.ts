import { compareTaskIds, getCurrentTask, isSorted, sortTasks } from "@/utils/tasks";
import { TaskItem } from "@/types/data";

const task = (id: string, completed = false): TaskItem => ({ id, title: `Task ${id}`, completed });
const ids = (tasks: TaskItem[]) => tasks.map((t) => t.id);

describe("compareTaskIds", () => {
  it("orders by timestamp, then counter, numerically", () => {
    expect(compareTaskIds("100-1", "200-1")).toBeLessThan(0);
    expect(compareTaskIds("100-9", "100-10")).toBeLessThan(0);
    expect(compareTaskIds("100-2", "100-2")).toBe(0);
  });

  it("falls back to string order for non-numeric ids", () => {
    expect(compareTaskIds("a", "b")).toBeLessThan(0);
  });
});

describe("sortTasks", () => {
  it("returns an empty list unchanged", () => {
    expect(sortTasks([])).toEqual([]);
  });

  it("puts open tasks first and completed tasks last", () => {
    const sorted = sortTasks([task("1-1", true), task("2-1"), task("3-1", true), task("4-1")]);
    expect(ids(sorted)).toEqual(["2-1", "4-1", "1-1", "3-1"]);
  });

  it("sorts each group by id, oldest first", () => {
    const sorted = sortTasks([task("30-1"), task("10-1", true), task("20-1"), task("5-1", true)]);
    expect(ids(sorted)).toEqual(["20-1", "30-1", "5-1", "10-1"]);
  });

  it("moves an unchecked task back into id order among the open tasks", () => {
    const sorted = sortTasks([task("1-1"), task("3-1"), task("2-1")]);
    expect(ids(sorted)).toEqual(["1-1", "2-1", "3-1"]);
  });

  it("does not mutate its input", () => {
    const input = [task("2-1"), task("1-1")];
    sortTasks(input);
    expect(ids(input)).toEqual(["2-1", "1-1"]);
  });
});

describe("isSorted", () => {
  it("is true for a sorted list and false otherwise", () => {
    expect(isSorted([task("1-1"), task("2-1", true)])).toBe(true);
    expect(isSorted([task("1-1", true), task("2-1")])).toBe(false);
  });
});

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

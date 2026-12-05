import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { getTasks, saveTasks } from "@/storage/tasks";

import { TaskItem } from "@/types/data";

type TasksContextValue = {
  tasks: TaskItem[],
  isLoaded: boolean,
  addTask: (title: string) => void,
  toggleTask: (id: string) => void,
  removeTask: (id: string) => void,
};

const TasksContext = createContext<TasksContextValue | null>(null);

// Coalesces rapid changes into a single AsyncStorage write.
const SAVE_DELAY_MS = 300;

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [ tasks, setTasks ] = useState<TaskItem[]>([]);
  const [ isLoaded, setIsLoaded ] = useState(false);
  const idCounter = useRef(0);

  useEffect(() => {
    let cancelled = false;

    getTasks()
      .then((stored) => {
        if (!cancelled) setTasks(stored);
      })
      .catch((error) => console.warn("Failed to load tasks - ", error?.message))
      .finally(() => {
        if (!cancelled) setIsLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Guard: never write before the stored list has loaded, or the empty
  // initial state would overwrite saved tasks. Throttled by a short timer.
  useEffect(() => {
    if (!isLoaded) return;

    const timer = setTimeout(() => {
      saveTasks(tasks).catch((error) =>
        console.warn("Failed to save tasks - ", error?.message)
      );
    }, SAVE_DELAY_MS);

    return () => clearTimeout(timer);
  }, [tasks, isLoaded]);

  const addTask = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;

    idCounter.current += 1;
    const id = `${Date.now()}-${idCounter.current}`;
    setTasks((prev) => [{ id, title: trimmed, completed: false }, ...prev]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const removeTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }, []);

  const value = useMemo(
    () => ({ tasks, isLoaded, addTask, toggleTask, removeTask }),
    [tasks, isLoaded, addTask, toggleTask, removeTask]
  );

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) throw new Error("useTasks must be used inside a TasksProvider");
  return context;
}

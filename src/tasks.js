// Core farm-task logic, kept separate from the server so it can be tested.

export const CATEGORIES = ["crops", "animals"];
export const REPEATS = ["none", "daily", "weekly", "monthly"];

export function todayString(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateString, days) {
  const date = new Date(`${dateString}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function nextDueDate(task) {
  if (task.repeat === "daily") return addDays(task.dueDate, 1);
  if (task.repeat === "weekly") return addDays(task.dueDate, 7);
  if (task.repeat === "monthly") {
    const date = new Date(`${task.dueDate}T12:00:00Z`);
    date.setUTCMonth(date.getUTCMonth() + 1);
    return date.toISOString().slice(0, 10);
  }
  return null;
}

export function validateTask(input) {
  const title = String(input.title || "").trim();
  if (!title) throw new Error("A task title is required.");
  if (title.length > 100) throw new Error("Task title is too long.");

  const category = input.category || "crops";
  if (!CATEGORIES.includes(category)) throw new Error("Category must be crops or animals.");

  const repeat = input.repeat || "none";
  if (!REPEATS.includes(repeat)) throw new Error("Repeat must be none, daily, weekly or monthly.");

  const dueDate = input.dueDate || todayString();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(dueDate))) {
    throw new Error("Due date must be a valid date.");
  }

  return {
    title,
    category,
    repeat,
    dueDate,
    notes: String(input.notes || "").trim().slice(0, 300),
  };
}

export function createTask(input, id = crypto.randomUUID()) {
  return { id, ...validateTask(input), completedAt: null, createdAt: new Date().toISOString() };
}

// Completing a repeating task schedules its next occurrence.
export function completeTask(task, completedAt = new Date().toISOString()) {
  const next = nextDueDate(task);
  if (next) return { ...task, dueDate: next, completedAt: null, lastCompletedAt: completedAt };
  return { ...task, completedAt };
}

// Sort open tasks into overdue / today / upcoming buckets.
export function bucketTasks(tasks, today = todayString()) {
  const weekEnd = addDays(today, 7);
  const open = tasks
    .filter((task) => !task.completedAt)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  return {
    overdue: open.filter((task) => task.dueDate < today),
    today: open.filter((task) => task.dueDate === today),
    upcoming: open.filter((task) => task.dueDate > today && task.dueDate <= weekEnd),
    later: open.filter((task) => task.dueDate > weekEnd),
    completed: tasks.filter((task) => task.completedAt),
  };
}

export function exampleTasks(today = todayString()) {
  return [
    createTask({ title: "Water the tomatoes", category: "crops", repeat: "daily", dueDate: today }),
    createTask({ title: "Check the goats and refill water", category: "animals", repeat: "daily", dueDate: today }),
    createTask({ title: "Collect eggs", category: "animals", repeat: "daily", dueDate: addDays(today, 1) }),
    createTask({ title: "Weed the potato plot", category: "crops", repeat: "weekly", dueDate: addDays(today, 2) }),
    createTask({ title: "Order animal feed", category: "animals", repeat: "monthly", dueDate: addDays(today, 5) }),
  ];
}

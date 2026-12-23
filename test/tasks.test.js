import assert from "node:assert/strict";
import test from "node:test";
import { bucketTasks, completeTask, createTask, nextDueDate } from "../src/tasks.js";

test("creates a valid crop task", () => {
  const task = createTask(
    { title: "Water tomatoes", category: "crops", dueDate: "2026-12-23", repeat: "daily" },
    "test-id",
  );
  assert.equal(task.id, "test-id");
  assert.equal(task.title, "Water tomatoes");
  assert.equal(task.completedAt, null);
});

test("rejects an empty title and bad category", () => {
  assert.throws(() => createTask({ title: "  " }), /title is required/);
  assert.throws(() => createTask({ title: "Feed", category: "fish" }), /crops or animals/);
});

test("repeating tasks move to their next date when completed", () => {
  const daily = createTask({ title: "Collect eggs", category: "animals", dueDate: "2026-12-23", repeat: "daily" });
  assert.equal(nextDueDate(daily), "2026-12-24");
  assert.equal(completeTask(daily).dueDate, "2026-12-24");

  const weekly = createTask({ title: "Weed plot", category: "crops", dueDate: "2026-12-23", repeat: "weekly" });
  assert.equal(completeTask(weekly).dueDate, "2026-12-30");
});

test("one-off tasks are marked completed", () => {
  const task = createTask({ title: "Fix fence", category: "animals", dueDate: "2026-12-23" });
  assert.ok(completeTask(task).completedAt);
});

test("buckets tasks into overdue, today and upcoming", () => {
  const tasks = [
    createTask({ title: "Old", category: "crops", dueDate: "2026-12-20" }),
    createTask({ title: "Now", category: "animals", dueDate: "2026-12-23" }),
    createTask({ title: "Soon", category: "crops", dueDate: "2026-12-27" }),
    createTask({ title: "Far", category: "crops", dueDate: "2027-02-01" }),
  ];
  const buckets = bucketTasks(tasks, "2026-12-23");
  assert.deepEqual(buckets.overdue.map((t) => t.title), ["Old"]);
  assert.deepEqual(buckets.today.map((t) => t.title), ["Now"]);
  assert.deepEqual(buckets.upcoming.map((t) => t.title), ["Soon"]);
  assert.deepEqual(buckets.later.map((t) => t.title), ["Far"]);
});

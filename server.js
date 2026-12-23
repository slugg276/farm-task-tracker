// Farm Task Tracker server.
// Node.js serves the web page and a small JSON API, and saves tasks
// to data/tasks.json. No external packages are needed.

import { createServer } from "node:http";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { bucketTasks, completeTask, createTask, exampleTasks } from "./src/tasks.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(root, "public");
const dataDir = join(root, "data");
const dataFile = join(dataDir, "tasks.json");
const port = Number(process.env.PORT) || 3000;

async function loadTasks() {
  if (!existsSync(dataFile)) {
    const tasks = exampleTasks();
    await saveTasks(tasks);
    return tasks;
  }
  return JSON.parse(await readFile(dataFile, "utf8"));
}

async function saveTasks(tasks) {
  await mkdir(dataDir, { recursive: true });
  await writeFile(dataFile, JSON.stringify(tasks, null, 2));
}

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

async function serveStatic(response, pathname) {
  const file = pathname === "/" ? "index.html" : pathname.slice(1);
  if (file.includes("..")) return sendJson(response, 400, { error: "Bad path." });
  try {
    const content = await readFile(join(publicDir, file));
    response.writeHead(200, { "Content-Type": mimeTypes[extname(file)] || "application/octet-stream" });
    response.end(content);
  } catch {
    sendJson(response, 404, { error: "Not found." });
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  try {
    if (url.pathname === "/api/tasks" && request.method === "GET") {
      const tasks = await loadTasks();
      return sendJson(response, 200, { tasks, buckets: bucketTasks(tasks) });
    }

    if (url.pathname === "/api/tasks" && request.method === "POST") {
      const tasks = await loadTasks();
      const task = createTask(await readJsonBody(request));
      tasks.push(task);
      await saveTasks(tasks);
      return sendJson(response, 201, task);
    }

    const completeMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)\/complete$/);
    if (completeMatch && request.method === "POST") {
      const tasks = await loadTasks();
      const index = tasks.findIndex((task) => task.id === completeMatch[1]);
      if (index === -1) return sendJson(response, 404, { error: "Task not found." });
      tasks[index] = completeTask(tasks[index]);
      await saveTasks(tasks);
      return sendJson(response, 200, tasks[index]);
    }

    const deleteMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
    if (deleteMatch && request.method === "DELETE") {
      const tasks = await loadTasks();
      const remaining = tasks.filter((task) => task.id !== deleteMatch[1]);
      if (remaining.length === tasks.length) return sendJson(response, 404, { error: "Task not found." });
      await saveTasks(remaining);
      return sendJson(response, 200, { deleted: true });
    }

    if (url.pathname.startsWith("/api/")) return sendJson(response, 404, { error: "Not found." });
    return serveStatic(response, url.pathname);
  } catch (error) {
    return sendJson(response, 400, { error: error.message });
  }
});

server.listen(port, () => {
  console.log(`Farm Task Tracker running at http://localhost:${port}`);
});

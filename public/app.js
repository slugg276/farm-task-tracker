// Browser side of the Farm Task Tracker.
// It talks to the Node.js API in server.js.

const form = document.querySelector("#task-form");
const sections = document.querySelector("#task-sections");
const filter = document.querySelector("#filter");
const errorBox = document.querySelector("#form-error");

let buckets = { overdue: [], today: [], upcoming: [], later: [], completed: [] };

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;",
  }[character]));
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Something went wrong.");
  return body;
}

async function loadTasks() {
  const data = await api("/api/tasks");
  buckets = data.buckets;
  render();
}

function taskItem(task) {
  const icon = task.category === "animals" ? "🐐" : "🌱";
  const repeat = task.repeat === "none" ? "" : ` · repeats ${task.repeat}`;
  const notes = task.notes ? ` · ${escapeHtml(task.notes)}` : "";
  return `
    <li class="task">
      <div>
        <strong>${icon} ${escapeHtml(task.title)}</strong>
        <small>Due ${escapeHtml(task.dueDate)}${repeat}${notes}</small>
      </div>
      <div class="task-actions">
        <button class="done" type="button" data-complete="${task.id}">Done</button>
        <button class="delete" type="button" data-delete="${task.id}">Delete</button>
      </div>
    </li>`;
}

function renderSection(title, tasks) {
  const visible = tasks.filter((task) => filter.value === "all" || task.category === filter.value);
  if (!visible.length) return "";
  return `<h3>${title}</h3><ul class="tasks">${visible.map(taskItem).join("")}</ul>`;
}

function render() {
  document.querySelector("#count-overdue").textContent = buckets.overdue.length;
  document.querySelector("#count-today").textContent = buckets.today.length;
  document.querySelector("#count-upcoming").textContent = buckets.upcoming.length;

  const html = [
    renderSection("⚠️ Overdue", buckets.overdue),
    renderSection("📅 Due today", buckets.today),
    renderSection("🌤️ Next 7 days", buckets.upcoming),
    renderSection("Later", buckets.later),
  ].join("");

  sections.innerHTML = html || '<p class="muted">Nothing scheduled. Add your first farm task.</p>';
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorBox.textContent = "";
  try {
    await api("/api/tasks", {
      method: "POST",
      body: JSON.stringify({
        title: document.querySelector("#title").value,
        category: document.querySelector("#category").value,
        dueDate: document.querySelector("#due-date").value,
        repeat: document.querySelector("#repeat").value,
        notes: document.querySelector("#notes").value,
      }),
    });
    form.reset();
    document.querySelector("#due-date").valueAsDate = new Date();
    await loadTasks();
  } catch (error) {
    errorBox.textContent = error.message;
  }
});

sections.addEventListener("click", async (event) => {
  const completeId = event.target.dataset.complete;
  const deleteId = event.target.dataset.delete;
  try {
    if (completeId) await api(`/api/tasks/${completeId}/complete`, { method: "POST" });
    if (deleteId) await api(`/api/tasks/${deleteId}`, { method: "DELETE" });
    if (completeId || deleteId) await loadTasks();
  } catch (error) {
    errorBox.textContent = error.message;
  }
});

filter.addEventListener("change", render);
document.querySelector("#due-date").valueAsDate = new Date();
loadTasks().catch((error) => { errorBox.textContent = error.message; });

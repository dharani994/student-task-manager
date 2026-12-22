const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const filterSelect = document.getElementById("filterSelect");
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

let tasks = loadTasks();

document.getElementById("today").textContent =
  new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  });

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("studentTasks")) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

function addTask(name, category) {
  tasks.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    category,
    completed: false
  });
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function renderTasks() {
  const filter = filterSelect.value;
  const visibleTasks = tasks.filter(task => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  taskList.replaceChildren();

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const content = document.createElement("div");
    content.className = "task-content";

    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;

    const category = document.createElement("span");
    category.className = "task-category";
    category.textContent = task.category;

    content.append(name, category);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.setAttribute("aria-label", `Delete ${task.name}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    item.append(checkbox, content, deleteButton);
    taskList.append(item);
  });

  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("pendingCount").textContent = tasks.length - completed;
  document.getElementById("completedCount").textContent = completed;

  emptyMessage.hidden = visibleTasks.length > 0;
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = taskInput.value.trim();

  if (!name) return;

  addTask(name, categoryInput.value);
  taskInput.value = "";
  taskInput.focus();
});

filterSelect.addEventListener("change", renderTasks);

renderTasks();

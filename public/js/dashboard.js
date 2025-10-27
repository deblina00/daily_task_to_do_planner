// public/js/dashboard.js
(async function () {
  // wait until DOM ready & window.APP defined
  document.addEventListener("DOMContentLoaded", async () => {
    const token = window.APP?.token || localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    const taskList = document.getElementById("taskList");
    const addTaskBtn = document.getElementById("addTaskBtn");
    const taskModal = document.getElementById("taskModal");
    const cancelTaskBtn = document.getElementById("cancelTaskBtn");
    const taskForm = document.getElementById("taskForm");

    const filterCategory = document.getElementById("filterCategory");
    const filterLabel = document.getElementById("filterLabel");
    const filterStatus = document.getElementById("filterStatus");
    const filterDue = document.getElementById("filterDue");

    let editTaskId = null;

    // load categories for modal and filter
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories", {
          headers: { Authorization: "Bearer " + token },
        });
        if (!res.ok) return;
        const categories = await res.json();
        const sel = document.getElementById("categorySelect");
        sel.innerHTML = '<option value="">None</option>';
        filterCategory.innerHTML = '<option value="">All Categories</option>';
        categories.forEach((c) => {
          const o1 = document.createElement("option");
          o1.value = c._id;
          o1.textContent = c.name;
          sel.appendChild(o1);
          const o2 = document.createElement("option");
          o2.value = c._id;
          o2.textContent = c.name;
          filterCategory.appendChild(o2);
        });
      } catch (err) {
        console.error("loadCategories", err);
      }
    }

    async function loadTasks() {
      try {
        let url = "/api/tasks";
        const params = [];
        if (filterStatus.value) params.push("status=" + filterStatus.value);
        if (filterDue.value) params.push("date=" + filterDue.value);
        if (filterCategory.value)
          params.push("category=" + filterCategory.value);
        if (filterLabel.value) params.push("label=" + filterLabel.value);
        if (params.length) url += "?" + params.join("&");

        const res = await fetch(url, {
          headers: { Authorization: "Bearer " + token },
        });
        if (!res.ok) {
          const txt = await res.text().catch(() => null);
          console.error("Load tasks failed", txt);
          taskList.innerHTML = '<p class="text-sm">Failed to load tasks.</p>';
          return;
        }
        const tasks = await res.json();
        renderTasks(tasks);
      } catch (err) {
        console.error(err);
        taskList.innerHTML = '<p class="text-sm">Error loading tasks.</p>';
      }
    }

    function renderTasks(tasks) {
      if (!Array.isArray(tasks) || !tasks.length) {
        taskList.innerHTML =
          '<p class="text-sm text-gray-600">No tasks found.</p>';
        return;
      }
      taskList.innerHTML = tasks
        .map((t) => {
          const labels =
            (t.labels && t.labels.map((l) => l.name).join(", ")) || "None";
          const category = t.categoryId?.name || "None";
          const due = t.dueDate ? new Date(t.dueDate).toLocaleString() : "—";
          return `
        <div class="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <div class="flex justify-between">
            <h3 class="font-semibold">${t.title}</h3>
            <div class="text-sm">${t.priority}</div>
          </div>
          <p class="text-sm mt-2 text-gray-600 dark:text-gray-300">${
            t.description || ""
          }</p>
          <div class="flex items-center justify-between mt-3 text-sm text-gray-500 dark:text-gray-400">
            <div>Category: ${category} • Labels: ${labels}</div>
            <div>Due: ${due}</div>
          </div>
          <div class="flex gap-2 mt-3">
            ${
              t.status !== "Completed"
                ? `<button onclick="window.__markComplete('${t._id}')" class="px-2 py-1 bg-green-500 text-white rounded text-sm">Complete</button>`
                : ""
            }
            <button onclick="window.__editTask('${
              t._id
            }')" class="px-2 py-1 bg-yellow-400 text-black rounded text-sm">Edit</button>
            <button onclick="window.__deleteTask('${
              t._1d || t._id
            }')" class="px-2 py-1 bg-red-500 text-white rounded text-sm">Delete</button>
          </div>
        </div>
      `;
        })
        .join("");
    }

    // expose helper functions for inline onclick usage above
    window.__editTask = async (id) => {
      const res = await fetch(`/api/tasks/${id}`, {
        headers: { Authorization: "Bearer " + token },
      });
      if (!res.ok) return alert("Task fetch failed");
      const t = await res.json();
      editTaskId = id;
      taskForm.title.value = t.title || "";
      taskForm.description.value = t.description || "";
      taskForm.priority.value = t.priority || "Low";
      taskForm.categoryId.value = t.categoryId?._id || "";
      // taskForm.labels.value = t.labels?.map((l) => l.name).join(", ") || "";
      const labelSelect = document.getElementById("labelSelect");
      if (labelSelect) {
        labelSelect.value = t.labels?.[0]?._id || ""; // assuming single-select for now
      } else if (taskForm.labels) {
        taskForm.labels.value = t.labels?.map((l) => l.name).join(", ") || "";
      }

      taskForm.dueDate.value = t.dueDate
        ? new Date(t.dueDate).toISOString().slice(0, 16)
        : "";
      document.getElementById("modalTitle").innerText = "Edit Task";
      taskModal.classList.remove("hidden");
    };

    window.__deleteTask = async (id) => {
      if (!confirm("Delete this task?")) return;
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) loadTasks();
      else alert("Delete failed");
    };

    window.__markComplete = async (id) => {
      if (!confirm("Mark as completed?")) return;
      const res = await fetch(`/api/tasks/${id}/complete`, {
        method: "PATCH",
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) loadTasks();
      else alert("Failed to mark complete");
    };

    // UI events
    addTaskBtn.addEventListener("click", () => {
      editTaskId = null;
      taskForm.reset();
      document.getElementById("modalTitle").innerText = "Add Task";
      taskModal.classList.remove("hidden");
    });

    cancelTaskBtn.addEventListener("click", () =>
      taskModal.classList.add("hidden")
    );

    taskForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(taskForm).entries());
      data.labels = data.labels
        ? data.labels
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      if (!data.categoryId) delete data.categoryId;
      const method = editTaskId ? "PUT" : "POST";
      const url = editTaskId ? `/api/tasks/${editTaskId}` : "/api/tasks";
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        taskModal.classList.add("hidden");
        loadTasks();
      } else {
        const err = await res.json().catch(() => ({}));
        alert(err.message || "Save failed");
      }
    });

    [filterCategory, filterLabel, filterStatus, filterDue].forEach((el) => {
      if (el) el.addEventListener("change", loadTasks);
      if (el && el.tagName === "INPUT") el.addEventListener("input", loadTasks);
    });

    // init
    await loadCategories();
    await loadTasks();
  });
})();

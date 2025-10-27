// public/js/reminders.js
(async function () {
  // wait until DOM ready & window.APP defined
  document.addEventListener("DOMContentLoaded", async () => {
    const token = window.APP?.token || localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }

    const listEl = document.getElementById("reminderList");
    const addBtn = document.getElementById("addReminderBtn");
    const modal = document.getElementById("reminderModal");
    const form = document.getElementById("reminderForm");
    const cancel = document.getElementById("cancelReminderBtn");

    async function load() {
      const res = await fetch("/api/reminders", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!res.ok) return (listEl.innerHTML = "<p>Error loading reminders</p>");
      const items = await res.json();
      listEl.innerHTML =
        items
          .map(
            (r) => `
      <div class="p-3 border rounded bg-white dark:bg-gray-800">
        <div class="flex justify-between">
          <div><b>${
            r.taskId?.title || "Task"
          }</b><div class="text-sm text-gray-500">${new Date(
              r.time
            ).toLocaleString()}</div></div>
          <div class="flex gap-2">
            <button onclick="window.__editRem('${
              r._id
            }')" class="px-2 py-1 bg-yellow-400 rounded">Edit</button>
            <button onclick="window.__delRem('${
              r._id
            }')" class="px-2 py-1 bg-red-500 text-white rounded">Delete</button>
          </div>
        </div>
      </div>
    `
          )
          .join("") || "<p>No reminders</p>";
    }

    window.__delRem = async (id) => {
      if (!confirm("Delete reminder?")) return;
      const res = await fetch("/api/reminders/" + id, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) load();
    };

    window.__editRem = async (id) => {
      const res = await fetch("/api/reminders", {
        headers: { Authorization: "Bearer " + token },
      });
      const list = await res.json();
      const r = list.find((x) => x._id === id);
      if (!r) return alert("Not found");
      form.taskId.value = r.taskId?._id || "";
      form.type.value = r.type;
      form.time.value = new Date(r.time).toISOString().slice(0, 16);
      form.dataset.edit = id;
      modal.classList.remove("hidden");
    };

    addBtn.addEventListener("click", () => {
      form.reset();
      delete form.dataset.edit;
      modal.classList.remove("hidden");
    });
    cancel.addEventListener("click", () => modal.classList.add("hidden"));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const id = form.dataset.edit;
      const url = id ? "/api/reminders/" + id : "/api/reminders";
      const method = id ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        modal.classList.add("hidden");
        load();
      } else alert("Save failed");
    });

    await load();
  });
})();

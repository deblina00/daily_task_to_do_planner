// public/js/manage.js
(async function () {
  document.addEventListener("DOMContentLoaded", async () => {
    const token = window.APP?.token || localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    // categories page
    const categoryForm = document.getElementById("categoryForm");
    const categoryList = document.getElementById("categoryList");

    // labels page
    const labelForm = document.getElementById("labelForm");
    const labelList = document.getElementById("labelList");

    async function loadCategories() {
      if (!categoryList) return;
      const res = await fetch("/api/categories", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!res.ok) return (categoryList.innerHTML = "<li>Error loading</li>");
      const cats = await res.json();
      categoryList.innerHTML =
        cats
          .map(
            (
              c
            ) => `<li class="p-2 border rounded flex justify-between items-center">
      <span>${c.name}${c.description ? " — " + c.description : ""}</span>
      <div class="flex gap-2">
        <button onclick="window.__delCategory('${
          c._id
        }')" class="px-2 py-1 text-sm bg-red-500 text-white rounded">Delete</button>
      </div>
    </li>`
          )
          .join("") || "<li>No categories</li>";
    }

    async function loadLabels() {
      if (!labelList) return;
      const res = await fetch("/api/categories/labels", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!res.ok) return (labelList.innerHTML = "<li>Error loading</li>");
      const labs = await res.json();
      labelList.innerHTML =
        labs
          .map(
            (
              l
            ) => `<li class="p-2 border rounded flex justify-between items-center">
      <span>${l.name}</span>
      <div class="flex gap-2">
        <button onclick="window.__delLabel('${l._id}')" class="px-2 py-1 text-sm bg-red-500 text-white rounded">Delete</button>
      </div>
    </li>`
          )
          .join("") || "<li>No labels</li>";
    }

    // expose deletion functions
    window.__delCategory = async (id) => {
      if (!confirm("Delete category?")) return;
      const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) loadCategories();
      else alert("Delete failed");
    };

    window.__delLabel = async (id) => {
      if (!confirm("Delete label?")) return;
      const res = await fetch(`/api/categories/labels/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token },
      });
      if (res.ok) loadLabels();
      else alert("Delete failed");
    };

    if (categoryForm) {
      categoryForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target).entries());
        const res = await fetch("/api/categories", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          e.target.reset();
          loadCategories();
        } else alert("Create failed");
      });
    }

    if (labelForm) {
      labelForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(e.target).entries());
        const res = await fetch("/api/categories/labels", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });
        if (res.ok) {
          e.target.reset();
          loadLabels();
        } else alert("Create failed");
      });
    }

    await loadCategories();
    await loadLabels();
  });
})();

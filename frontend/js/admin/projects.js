/* Projects CRUD Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/public/projects");
    var tbody = document.getElementById("projects-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td>";
      tr.children[0].textContent = item.title;
      tr.children[1].textContent = (item.tags || []).join(", ");
      var editBtn = document.createElement("button");
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.onclick = function () {
        document.getElementById("proj-id").value = item.id;
        document.getElementById("proj-title").value = item.title;
        document.getElementById("proj-tags").value = (item.tags || []).join(", ");
        document.getElementById("proj-img").value = item.image_url || "";
        document.getElementById("proj-url").value = item.project_url || "";
        document.getElementById("proj-label").value = item.link_label || "View Project";
        document.getElementById("proj-order").value = item.display_order;
        document.getElementById("proj-desc").value = item.description || "";
      };
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this project?")) return;
        await window.AdminAPI.request("/api/admin/projects/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Project deleted.", "success");
        load();
      };
      tr.children[2].append(editBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.projects = load;

  document.getElementById("proj-reset").onclick = function () {
    document.getElementById("projects-form").reset();
    document.getElementById("proj-id").value = "";
  };

  document.getElementById("projects-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("proj-id").value;
    var body = {
      title: document.getElementById("proj-title").value.trim(),
      tags: document.getElementById("proj-tags").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
      image_url: document.getElementById("proj-img").value.trim() || null,
      project_url: document.getElementById("proj-url").value.trim() || null,
      link_label: document.getElementById("proj-label").value.trim() || "View Project",
      display_order: parseInt(document.getElementById("proj-order").value || "0", 10),
      description: document.getElementById("proj-desc").value.trim()
    };
    try {
      await window.AdminAPI.request(id ? "/api/admin/projects/" + id : "/api/admin/projects", {
        method: id ? "PUT" : "POST",
        body: body
      });
      window.AdminAPI.toast("Project saved!", "success");
      document.getElementById("proj-reset").click();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

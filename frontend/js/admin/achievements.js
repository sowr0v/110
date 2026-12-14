/* Achievements CRUD Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/public/achievements");
    var tbody = document.getElementById("achievements-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td>";
      tr.children[0].textContent = item.title;
      tr.children[1].textContent = item.category;
      var editBtn = document.createElement("button");
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.onclick = function () {
        document.getElementById("ach-id").value = item.id;
        document.getElementById("ach-title").value = item.title;
        document.getElementById("ach-tag").value = item.tag || "";
        document.getElementById("ach-category").value = item.category;
        document.getElementById("ach-img").value = item.image_url || "";
        document.getElementById("ach-order").value = item.display_order;
      };
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this achievement?")) return;
        await window.AdminAPI.request("/api/admin/achievements/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Achievement deleted.", "success");
        load();
      };
      tr.children[2].append(editBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.achievements = load;

  document.getElementById("ach-reset").onclick = function () {
    document.getElementById("achievements-form").reset();
    document.getElementById("ach-id").value = "";
  };

  document.getElementById("achievements-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("ach-id").value;
    var body = {
      title: document.getElementById("ach-title").value.trim(),
      tag: document.getElementById("ach-tag").value.trim() || null,
      category: document.getElementById("ach-category").value,
      image_url: document.getElementById("ach-img").value.trim() || null,
      display_order: parseInt(document.getElementById("ach-order").value || "0", 10)
    };
    try {
      await window.AdminAPI.request(id ? "/api/admin/achievements/" + id : "/api/admin/achievements", {
        method: id ? "PUT" : "POST",
        body: body
      });
      window.AdminAPI.toast("Achievement saved!", "success");
      document.getElementById("ach-reset").click();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

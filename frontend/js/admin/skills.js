/* Skills CRUD Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/public/skills");
    var tbody = document.getElementById("skills-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td><td></td>";
      tr.children[0].textContent = item.name;
      tr.children[1].textContent = item.category;
      tr.children[2].textContent = item.is_pill ? "Tech Pill" : "Card";
      var editBtn = document.createElement("button");
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.onclick = function () {
        document.getElementById("skill-id").value = item.id;
        document.getElementById("skill-name").value = item.name;
        document.getElementById("skill-category").value = item.category;
        document.getElementById("skill-order").value = item.display_order;
        document.getElementById("skill-pill").value = String(item.is_pill);
        document.getElementById("skill-desc").value = item.description || "";
      };
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this skill?")) return;
        await window.AdminAPI.request("/api/admin/skills/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Skill deleted.", "success");
        load();
      };
      tr.children[3].append(editBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.skills = load;

  document.getElementById("skill-reset").onclick = function () {
    document.getElementById("skills-form").reset();
    document.getElementById("skill-id").value = "";
  };

  document.getElementById("skills-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("skill-id").value;
    var body = {
      name: document.getElementById("skill-name").value.trim(),
      category: document.getElementById("skill-category").value.trim(),
      display_order: parseInt(document.getElementById("skill-order").value || "0", 10),
      is_pill: document.getElementById("skill-pill").value === "true",
      description: document.getElementById("skill-desc").value.trim()
    };
    try {
      await window.AdminAPI.request(id ? "/api/admin/skills/" + id : "/api/admin/skills", {
        method: id ? "PUT" : "POST",
        body: body
      });
      window.AdminAPI.toast("Skill saved!", "success");
      document.getElementById("skill-reset").click();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

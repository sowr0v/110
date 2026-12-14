/* Education CRUD Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/public/education");
    var tbody = document.getElementById("education-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td><td></td>";
      tr.children[0].textContent = item.degree;
      tr.children[1].textContent = item.institution;
      tr.children[2].textContent = item.period;
      var editBtn = document.createElement("button");
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.onclick = function () {
        document.getElementById("edu-id").value = item.id;
        document.getElementById("edu-degree").value = item.degree;
        document.getElementById("edu-institution").value = item.institution;
        document.getElementById("edu-period").value = item.period;
        document.getElementById("edu-order").value = item.display_order;
        document.getElementById("edu-desc").value = item.description || "";
        window.scrollTo({ top: 0, behavior: "smooth" });
        document.getElementById("edu-degree").focus();
      };
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this education entry?")) return;
        await window.AdminAPI.request("/api/admin/education/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Education deleted.", "success");
        load();
      };
      tr.children[3].append(editBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.education = load;

  document.getElementById("edu-reset").onclick = function () {
    document.getElementById("education-form").reset();
    document.getElementById("edu-id").value = "";
  };

  document.getElementById("education-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("edu-id").value;
    var body = {
      degree: document.getElementById("edu-degree").value.trim(),
      institution: document.getElementById("edu-institution").value.trim(),
      period: document.getElementById("edu-period").value.trim(),
      display_order: parseInt(document.getElementById("edu-order").value || "0", 10),
      description: document.getElementById("edu-desc").value.trim()
    };
    try {
      await window.AdminAPI.request(id ? "/api/admin/education/" + id : "/api/admin/education", {
        method: id ? "PUT" : "POST",
        body: body
      });
      window.AdminAPI.toast("Education saved!", "success");
      document.getElementById("edu-reset").click();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

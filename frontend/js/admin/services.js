/* Services CRUD Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/public/services");
    var tbody = document.getElementById("services-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td>";
      tr.children[0].textContent = item.title;
      tr.children[1].textContent = item.icon_class;
      var editBtn = document.createElement("button");
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.onclick = function () {
        document.getElementById("srv-id").value = item.id;
        document.getElementById("srv-title").value = item.title;
        document.getElementById("srv-icon").value = item.icon_class;
        document.getElementById("srv-url").value = item.link_url || "";
        document.getElementById("srv-order").value = item.display_order;
        document.getElementById("srv-desc").value = item.description || "";
      };
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this service?")) return;
        await window.AdminAPI.request("/api/admin/services/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Service deleted.", "success");
        load();
      };
      tr.children[2].append(editBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.services = load;

  document.getElementById("srv-reset").onclick = function () {
    document.getElementById("services-form").reset();
    document.getElementById("srv-id").value = "";
  };

  document.getElementById("services-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("srv-id").value;
    var body = {
      title: document.getElementById("srv-title").value.trim(),
      icon_class: document.getElementById("srv-icon").value.trim() || "flaticon-ideas",
      link_url: document.getElementById("srv-url").value.trim() || null,
      display_order: parseInt(document.getElementById("srv-order").value || "0", 10),
      description: document.getElementById("srv-desc").value.trim()
    };
    try {
      await window.AdminAPI.request(id ? "/api/admin/services/" + id : "/api/admin/services", {
        method: id ? "PUT" : "POST",
        body: body
      });
      window.AdminAPI.toast("Service saved!", "success");
      document.getElementById("srv-reset").click();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

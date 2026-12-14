/* Counters CRUD Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/public/counters");
    var tbody = document.getElementById("counters-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td>";
      tr.children[0].textContent = item.label;
      tr.children[1].textContent = item.target_value;
      var editBtn = document.createElement("button");
      editBtn.className = "btn btn-secondary btn-sm";
      editBtn.textContent = "Edit";
      editBtn.onclick = function () {
        document.getElementById("cnt-id").value = item.id;
        document.getElementById("cnt-label").value = item.label;
        document.getElementById("cnt-value").value = item.target_value;
        document.getElementById("cnt-order").value = item.display_order;
      };
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this counter?")) return;
        await window.AdminAPI.request("/api/admin/counters/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Counter deleted.", "success");
        load();
      };
      tr.children[2].append(editBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.counters = load;

  document.getElementById("cnt-reset").onclick = function () {
    document.getElementById("counters-form").reset();
    document.getElementById("cnt-id").value = "";
  };

  document.getElementById("counters-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    var id = document.getElementById("cnt-id").value;
    var body = {
      label: document.getElementById("cnt-label").value.trim(),
      target_value: parseInt(document.getElementById("cnt-value").value || "0", 10),
      display_order: parseInt(document.getElementById("cnt-order").value || "0", 10)
    };
    try {
      await window.AdminAPI.request(id ? "/api/admin/counters/" + id : "/api/admin/counters", {
        method: id ? "PUT" : "POST",
        body: body
      });
      window.AdminAPI.toast("Counter saved!", "success");
      document.getElementById("cnt-reset").click();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

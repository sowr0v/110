/* Social Links Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/admin/social-links");
    var tbody = document.getElementById("social-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td><td></td>";
      tr.children[0].textContent = item.platform;
      tr.children[1].textContent = item.handle || "-";
      tr.children[2].textContent = item.url;
      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this social link?")) return;
        await window.AdminAPI.request("/api/admin/social-links/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Social link deleted.", "success");
        load();
      };
      tr.children[3].appendChild(delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules["social-links"] = load;

  document.getElementById("social-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    try {
      await window.AdminAPI.request("/api/admin/social-links", {
        method: "POST",
        body: {
          platform: document.getElementById("soc-platform").value.trim(),
          handle: document.getElementById("soc-handle").value.trim() || null,
          url: document.getElementById("soc-url").value.trim(),
          icon_class: document.getElementById("soc-icon").value.trim() || "icon-globe",
          display_order: 0
        }
      });
      window.AdminAPI.toast("Social link added!", "success");
      document.getElementById("social-form").reset();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

/* Website Settings & Security (Password Change) Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  window.AdminModules.settings = async function () {
    try {
      var s = await window.AdminAPI.request("/api/admin/settings");
      document.getElementById("set-email").value = s.contact_email || "";
      document.getElementById("set-phone").value = s.contact_phone || "";
      document.getElementById("set-address").value = s.address || "";
      document.getElementById("set-map").value = s.map_url || "";
      document.getElementById("set-footer").value = s.footer_text || "";
      document.getElementById("set-chatbot").value = String(s.chatbot_enabled !== false);
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  };

  document.getElementById("settings-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    try {
      var current = await window.AdminAPI.request("/api/admin/settings");
      await window.AdminAPI.request("/api/admin/settings", {
        method: "PUT",
        body: Object.assign({}, current, {
          site_title: current.site_title || "Mijanur Rahman — Portfolio",
          contact_email: document.getElementById("set-email").value.trim() || null,
          contact_phone: document.getElementById("set-phone").value.trim() || null,
          address: document.getElementById("set-address").value.trim() || null,
          map_url: document.getElementById("set-map").value.trim() || null,
          footer_text: document.getElementById("set-footer").value.trim() || null,
          chatbot_enabled: document.getElementById("set-chatbot").value === "true"
        })
      });
      window.AdminAPI.toast("Website settings saved!", "success");
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });

  document.getElementById("password-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    try {
      await window.AdminAPI.request("/api/admin/auth/change-password", {
        method: "POST",
        body: {
          current_password: document.getElementById("sec-current").value,
          new_password: document.getElementById("sec-new").value
        }
      });
      window.AdminAPI.toast("Password updated successfully!", "success");
      document.getElementById("password-form").reset();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

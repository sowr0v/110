/* SEO Settings Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  window.AdminModules.seo = async function () {
    try {
      var s = await window.AdminAPI.request("/api/admin/settings");
      document.getElementById("seo-title").value = s.site_title || "Mijanur Rahman — Portfolio";
      document.getElementById("seo-desc").value = s.meta_description || "";
      document.getElementById("seo-keywords").value = s.seo_keywords || "";
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  };

  document.getElementById("seo-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    try {
      var current = await window.AdminAPI.request("/api/admin/settings");
      await window.AdminAPI.request("/api/admin/settings", {
        method: "PUT",
        body: Object.assign({}, current, {
          site_title: document.getElementById("seo-title").value.trim(),
          meta_description: document.getElementById("seo-desc").value.trim(),
          seo_keywords: document.getElementById("seo-keywords").value.trim()
        })
      });
      window.AdminAPI.toast("SEO settings saved!", "success");
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

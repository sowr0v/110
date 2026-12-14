/* Profile & About Me Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  window.AdminModules.profile = async function () {
    try {
      var p = await window.AdminAPI.request("/api/public/profile");
      if (p && p.full_name) {
        document.getElementById("prof-full-name").value = p.full_name || "";
        document.getElementById("prof-brand-name").value = p.brand_name || "Mijanur.";
        document.getElementById("prof-greeting").value = p.greeting || "";
        document.getElementById("prof-availability").value = p.availability_text || "";
        document.getElementById("prof-birthday").value = p.birthday || "";
        document.getElementById("prof-university").value = p.university || "";
        document.getElementById("prof-hero1").value = p.hero_image_1_url || "";
        document.getElementById("prof-hero2").value = p.hero_image_2_url || "";
        document.getElementById("prof-about-img").value = p.about_image_url || "";
        document.getElementById("prof-cv").value = p.cv_url || "";
        document.getElementById("prof-roles").value = (p.hero_roles || []).join(", ");
        document.getElementById("prof-motto").value = p.motto || "";
        document.getElementById("prof-bio").value = p.bio || "";
      }
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  };

  document.getElementById("profile-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    try {
      await window.AdminAPI.request("/api/admin/profile", {
        method: "PUT",
        body: {
          full_name: document.getElementById("prof-full-name").value.trim(),
          brand_name: document.getElementById("prof-brand-name").value.trim(),
          greeting: document.getElementById("prof-greeting").value.trim(),
          availability_text: document.getElementById("prof-availability").value.trim(),
          birthday: document.getElementById("prof-birthday").value.trim(),
          university: document.getElementById("prof-university").value.trim(),
          hero_image_1_url: document.getElementById("prof-hero1").value.trim() || null,
          hero_image_2_url: document.getElementById("prof-hero2").value.trim() || null,
          about_image_url: document.getElementById("prof-about-img").value.trim() || null,
          cv_url: document.getElementById("prof-cv").value.trim() || null,
          hero_roles: document.getElementById("prof-roles").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
          motto: document.getElementById("prof-motto").value.trim(),
          bio: document.getElementById("prof-bio").value.trim()
        }
      });
      window.AdminAPI.toast("Profile updated!", "success");
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });
})();

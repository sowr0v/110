/* Dashboard Overview & Health */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  window.AdminModules.dashboard = async function () {
    try {
      var [health, proj, skills, ach, edu, msgs] = await Promise.all([
        window.AdminAPI.request("/api/health"),
        window.AdminAPI.request("/api/public/projects"),
        window.AdminAPI.request("/api/public/skills"),
        window.AdminAPI.request("/api/public/achievements"),
        window.AdminAPI.request("/api/public/education"),
        window.AdminAPI.request("/api/admin/messages")
      ]);
      document.getElementById("stat-projects").textContent = proj.length;
      document.getElementById("stat-skills").textContent = skills.length;
      document.getElementById("stat-achievements").textContent = ach.length;
      document.getElementById("stat-education").textContent = edu.length;
      document.getElementById("stat-messages").textContent = msgs.length;
      document.getElementById("stat-unread").textContent = msgs.filter(function (m) { return !m.is_read; }).length;
      document.getElementById("system-health-text").textContent =
        "API Status: " + health.status.toUpperCase() + " | Database: " + health.database.toUpperCase();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  };
})();

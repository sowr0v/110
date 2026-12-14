/* Admin Portal Bootstrap, Login, Logout & Panel Router */
(function () {
  "use strict";

  var loginForm = document.getElementById("login-form");
  var togglePwd = document.getElementById("toggle-password");
  var pwdInput = document.getElementById("login-password");
  var sidebar = document.getElementById("admin-sidebar");

  if (togglePwd && pwdInput) {
    togglePwd.addEventListener("click", function () {
      var isPwd = pwdInput.type === "password";
      pwdInput.type = isPwd ? "text" : "password";
      togglePwd.textContent = isPwd ? "Hide" : "Show";
    });
  }

  document.getElementById("mobile-menu-btn").addEventListener("click", function () {
    sidebar.classList.toggle("open");
  });

  function switchPanel(panelName) {
    document.querySelectorAll(".admin-panel").forEach(function (p) { p.classList.add("hidden"); });
    document.querySelectorAll(".nav-btn[data-panel]").forEach(function (b) { b.classList.remove("active"); });

    var target = document.getElementById("panel-" + panelName);
    var btn = document.querySelector('.nav-btn[data-panel="' + panelName + '"]');
    if (target) target.classList.remove("hidden");
    if (btn) {
      btn.classList.add("active");
      document.getElementById("topbar-title").textContent = btn.textContent;
    }
    sidebar.classList.remove("open");

    if (window.AdminModules && typeof window.AdminModules[panelName] === "function") {
      window.AdminModules[panelName]();
    }
  }

  document.querySelectorAll(".nav-btn[data-panel]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchPanel(btn.getAttribute("data-panel"));
    });
  });

  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    var submitBtn = document.getElementById("login-submit");
    var errEl = document.getElementById("login-error");
    errEl.classList.add("hidden");
    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in...";

    try {
      sessionStorage.setItem("admin_api_base", window.AdminAPI.getBaseUrl());
      var res = await window.AdminAPI.request("/api/admin/auth/login", {
        method: "POST",
        body: {
          username: document.getElementById("login-username").value.trim(),
          password: pwdInput.value
        }
      });
      pwdInput.value = "";
      window.AdminAPI.setCsrf(res.csrf_token);
      window.AdminAPI.showDashboard(res.user);
      switchPanel("dashboard");
    } catch (err) {
      errEl.textContent = err.message || "Login failed.";
      errEl.classList.remove("hidden");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign In";
    }
  });

  document.getElementById("logout-btn").addEventListener("click", async function () {
    try {
      await window.AdminAPI.request("/api/admin/auth/logout", { method: "POST" });
    } catch (_) {
      // Ignore if already expired
    }
    window.AdminAPI.setCsrf(null);
    window.AdminAPI.showLogin();
  });

  // Restore session on page refresh
  (async function restoreSession() {
    try {
      var res = await window.AdminAPI.request("/api/admin/auth/me");
      if (res && res.user) {
        window.AdminAPI.setCsrf(res.csrf_token);
        window.AdminAPI.showDashboard(res.user);
        switchPanel("dashboard");
      }
    } catch (_) {
      // Not logged in yet; stay on login view
    }
  })();
})();

/* Centralized API Client & Authentication (in-memory CSRF, HTTP-only session cookie) */
(function () {
  "use strict";

  var csrfToken = null;
  var currentUser = null;

  function getBaseUrl() {
    if (window.PORTFOLIO_API_BASE) {
      return window.PORTFOLIO_API_BASE.replace(/\/+$/, "");
    }
    var host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      return "http://" + host + ":8001";
    }
    return "";
  }

  function toast(message, type) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var el = document.createElement("div");
    el.className = "toast " + (type === "error" ? "toast-error" : "toast-success");
    el.textContent = message;
    container.appendChild(el);
    setTimeout(function () { el.remove(); }, 3500);
  }

  async function request(path, options) {
    var opts = Object.assign({ method: "GET", headers: {} }, options || {});
    opts.credentials = "include";
    if (opts.body && typeof opts.body === "object" && !(opts.body instanceof FormData)) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(opts.body);
    }
    if (["POST", "PUT", "PATCH", "DELETE"].includes(opts.method.toUpperCase()) && csrfToken) {
      opts.headers["X-CSRF-Token"] = csrfToken;
    }

    var res = await fetch(getBaseUrl() + path, opts);
    if (res.status === 401) {
      csrfToken = null;
      currentUser = null;
      showLogin("Session expired or unauthorized. Please sign in.");
      throw new Error("Unauthorized");
    }
    if (res.status === 204) return null;

    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      throw new Error(data.detail || "Request failed (" + res.status + ")");
    }
    return data;
  }

  function showLogin(errorMsg) {
    document.getElementById("login-view").classList.remove("hidden");
    document.getElementById("dashboard-view").classList.add("hidden");
    var errEl = document.getElementById("login-error");
    if (errorMsg) {
      errEl.textContent = errorMsg;
      errEl.classList.remove("hidden");
    } else {
      errEl.classList.add("hidden");
    }
  }

  function showDashboard(user) {
    currentUser = user;
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("dashboard-view").classList.remove("hidden");
    document.getElementById("admin-user-badge").textContent = user.username + " (" + user.role + ")";
  }

  window.AdminAPI = {
    request: request,
    toast: toast,
    getBaseUrl: getBaseUrl,
    setCsrf: function (t) { csrfToken = t; },
    showLogin: showLogin,
    showDashboard: showDashboard,
    getUser: function () { return currentUser; }
  };
})();

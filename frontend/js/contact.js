/* Contact: FastAPI backend submission with Formspree fallback */
(function () {
  "use strict";

  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("contact-submit-btn");

  if (!form || !statusEl) return;

  function getApiBase() {
    if (window.PORTFOLIO_API_BASE) return window.PORTFOLIO_API_BASE.replace(/\/+$/, "");
    var host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return "http://" + host + ":8001";
    return "";
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    var payload = {
      name: document.getElementById("name").value.trim(),
      email: document.getElementById("email").value.trim(),
      subject: document.getElementById("subject").value.trim(),
      message: document.getElementById("message").value.trim()
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
    }
    statusEl.style.color = "#ffbd39";
    statusEl.textContent = "Sending your message...";

    var apiBase = getApiBase();
    try {
      var res = await fetch(apiBase + "/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        statusEl.style.color = "#22c55e";
        statusEl.textContent = "Thanks! Your message has been sent successfully.";
        form.reset();
        return;
      }
      throw new Error("Backend rejected");
    } catch (_) {
      statusEl.style.color = "#ef4444";
      statusEl.textContent = "Could not send message. Please try again.";
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Message";
      }
    }
  });
})();

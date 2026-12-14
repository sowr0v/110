/* ==========================================================================
   Mijanur Rahman Portfolio - Interactive Features
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // Scroll Progress Bar & Back-to-Top Button
  // --------------------------------------------------------------------------
  var scrollProgress = document.getElementById("scroll-progress");
  var backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", function () {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (scrollProgress && docHeight > 0) {
      scrollProgress.style.width = ((scrollTop / docHeight) * 100).toFixed(2) + "%";
    }
    if (backToTop) {
      if (scrollTop > 400) {
        backToTop.classList.add("visible");
      } else {
        backToTop.classList.remove("visible");
      }
    }
  });

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // --------------------------------------------------------------------------
  // Hero Role Typewriter Effect
  // --------------------------------------------------------------------------
  var roleTarget = document.getElementById("hero-role-rotator");
  if (roleTarget) {
    var roles = [
      "Web Developer & Cyber Security Enthusiast",
      "CSE Undergraduate @ UAP",
      "Graphic Designer & Problem Solver"
    ];
    var rIdx = 0;
    var cIdx = roles[0].length;
    var deleting = true;

    setInterval(function () {
      var current = roles[rIdx];
      if (deleting) {
        cIdx--;
        roleTarget.textContent = current.substring(0, cIdx);
        if (cIdx <= 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
        }
      } else {
        cIdx++;
        roleTarget.textContent = current.substring(0, cIdx);
        if (cIdx >= current.length) {
          deleting = true;
        }
      }
    }, 85);
  }

  // --------------------------------------------------------------------------
  // Achievements Category Filter
  // --------------------------------------------------------------------------
  var filterBtns = document.querySelectorAll(".filter-pill");
  var galleryItems = document.querySelectorAll(".gallery-item[data-category]");

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var filter = btn.getAttribute("data-filter");
      galleryItems.forEach(function (item) {
        if (filter === "all" || item.getAttribute("data-category") === filter) {
          item.classList.remove("hidden-item");
        } else {
          item.classList.add("hidden-item");
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // Mobile navbar auto-close on anchor click
  // --------------------------------------------------------------------------
  document.querySelectorAll("#ftco-nav a.nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
      var navCollapse = document.getElementById("ftco-nav");
      if (navCollapse && navCollapse.classList.contains("show") && window.jQuery) {
        window.jQuery(navCollapse).collapse("hide");
      }
    });
  });

  // --------------------------------------------------------------------------
  // Achievements Lightbox Modal
  // --------------------------------------------------------------------------
  var modal = document.getElementById("myModal");
  var fullImg = document.getElementById("fullImg");
  var captionEl = document.getElementById("modalCaption");

  window.openModal = function (src, title) {
    if (!modal || !fullImg) return;
    fullImg.src = src;
    fullImg.alt = title || "Achievement preview";
    if (captionEl) captionEl.textContent = title || "";
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  window.closeModal = function () {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
  };

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) {
        window.closeModal();
      }
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      window.closeModal();
    }
  });

  // --------------------------------------------------------------------------
  // Contact Form (Formspree)
  // --------------------------------------------------------------------------
  var form = document.getElementById("contact-form");
  var statusEl = document.getElementById("form-status");
  var submitBtn = document.getElementById("contact-submit-btn");

  if (form && statusEl) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var data = new FormData(form);

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }
      statusEl.style.color = "#ffbd39";
      statusEl.textContent = "Sending your message...";

      fetch(form.action, {
        method: form.method,
        body: data,
        headers: { Accept: "application/json" }
      })
        .then(function (response) {
          if (response.ok) {
            statusEl.style.color = "#22c55e";
            statusEl.textContent = "Thanks! Your message has been sent successfully.";
            form.reset();
          } else {
            statusEl.style.color = "#ef4444";
            statusEl.textContent = "Oops! There was a problem. Please check your details and try again.";
          }
        })
        .catch(function () {
          statusEl.style.color = "#ef4444";
          statusEl.textContent = "Network error! Could not reach the server.";
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = "Send Message";
          }
        });
    });
  }

  // --------------------------------------------------------------------------
  // AI Portfolio Assistant Widget
  // --------------------------------------------------------------------------
  var chatContainer = document.getElementById("chatContainer");
  var chatbox = document.getElementById("chatbox");
  var userInput = document.getElementById("userInput");

  window.toggleChat = function () {
    if (!chatContainer) return;
    chatContainer.classList.toggle("active");
    if (chatContainer.classList.contains("active") && userInput) {
      setTimeout(function () {
        userInput.focus();
      }, 150);
    }
  };

  window.askSuggestion = function (topic) {
    if (!userInput) return;
    userInput.value = topic;
    window.sendMessage();
  };

  window.sendMessage = function () {
    if (!userInput || !chatbox) return;
    var message = userInput.value.trim();
    if (!message) return;

    var userBubble = document.createElement("div");
    userBubble.className = "user-message";
    userBubble.textContent = message;
    chatbox.appendChild(userBubble);

    userInput.value = "";
    chatbox.scrollTop = chatbox.scrollHeight;

    var reply = generateReply(message.toLowerCase());
    typeEffect(reply);
  };

  if (userInput) {
    userInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        window.sendMessage();
      }
    });
  }

  function generateReply(msg) {
    if (msg.includes("assalam") || msg.includes("salam")) {
      return "Wa Alaikum Assalam! Welcome to Mijanur Rahman's portfolio. How can I help you today?";
    }
    if (/\b(hi|hello|hey)\b/.test(msg)) {
      return "Hello! I'm Sowrov's portfolio assistant. Ask me about his skills, education, projects, achievements, or contact info!";
    }
    if (msg.includes("name") || msg.includes("who are you") || msg.includes("who is")) {
      return "He is Mijanur Rahman (Sowrov), a Computer Science & Engineering student at UAP, Web Developer, and Cyber Security enthusiast from Dhaka, Bangladesh.";
    }
    if (msg.includes("uap") || msg.includes("university") || msg.includes("education") || msg.includes("study")) {
      return "He is pursuing a B.Sc. in Computer Science and Engineering (CSE) at the University of Asia Pacific (2023 – Present), after completing HSC at Government Science College, Dhaka.";
    }
    if (msg.includes("skill") || msg.includes("language") || msg.includes("stack")) {
      return "His core skills include C, C++, Java, Python, MySQL, HTML5, CSS3, JavaScript, Bootstrap, Graphic Design, and Cyber Security fundamentals.";
    }
    if (msg.includes("cyber") || msg.includes("security")) {
      return "He is an active member of the UAP Cyber Security Club and participates in cybersecurity workshops and tech fests.";
    }
    if (msg.includes("achieve") || msg.includes("certificate") || msg.includes("award")) {
      return "His achievements include BCS ICT Fest 2025, Hands-on Overleaf & LaTeX, Cyber Security Club membership, Spoken English, and Personal Leadership courses.";
    }
    if (msg.includes("project") || msg.includes("work")) {
      return "Recent projects include a Database Management System for Private Universities in Bangladesh, a Digital Logic Design Project, and this Portfolio Design. Scroll to the Projects section to inspect them!";
    }
    if (msg.includes("contact") || msg.includes("email") || msg.includes("phone") || msg.includes("hire")) {
      return "You can reach him at 23201110@uap-bd.edu, call 01635070125, or use the Contact form right on this page.";
    }
    if (msg.includes("github") || msg.includes("codeforces") || msg.includes("youtube")) {
      return "GitHub: github.com/sowr0v | Codeforces: mijanur.rahman | YouTube: @LearnWithSowrov";
    }
    if (msg.includes("cv") || msg.includes("resume")) {
      return "Click the 'Download CV' button in the About Me section to view or download his latest CV.";
    }
    if (msg.includes("location") || msg.includes("address") || msg.includes("bangladesh") || msg.includes("dhaka")) {
      return "He is based in Farmgate, Dhaka-1215, Bangladesh.";
    }
    return "You can ask me about Mijanur's skills, education, projects, achievements, GitHub, or contact details!";
  }

  function typeEffect(text) {
    var aiBubble = document.createElement("div");
    aiBubble.className = "ai-message";
    chatbox.appendChild(aiBubble);

    var i = 0;
    var timer = setInterval(function () {
      aiBubble.textContent += text.charAt(i);
      i++;
      chatbox.scrollTop = chatbox.scrollHeight;
      if (i >= text.length) {
        clearInterval(timer);
      }
    }, 16);
  }
})();

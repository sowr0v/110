/* Public Portfolio Dynamic Hydration Client (with graceful static fallback) */
(function () {
  "use strict";

  function getApiBase() {
    if (window.PORTFOLIO_API_BASE) return window.PORTFOLIO_API_BASE.replace(/\/+$/, "");
    var host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") return "http://" + host + ":8001";
    return "";
  }

  var API = getApiBase();
  if (!API) return;

  async function fetchJson(path) {
    var res = await fetch(API + path, { headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return res.json();
  }

  function esc(str) {
    var d = document.createElement("div");
    d.textContent = str == null ? "" : String(str);
    return d.innerHTML;
  }

  async function hydratePortfolio() {
    try {
      var [profile, education, skills, projects, achievements, services, counters] = await Promise.all([
        fetchJson("/api/public/profile"),
        fetchJson("/api/public/education"),
        fetchJson("/api/public/skills"),
        fetchJson("/api/public/projects"),
        fetchJson("/api/public/achievements"),
        fetchJson("/api/public/services"),
        fetchJson("/api/public/counters")
      ]);

      // 1. Profile & About
      if (profile && profile.full_name) {
        var brand = document.querySelector(".navbar-brand");
        if (brand && profile.brand_name) brand.innerHTML = esc(profile.brand_name);
        var motto = document.querySelector(".motto-quote");
        if (motto && profile.motto) motto.textContent = profile.motto;
        var cvBtn = document.querySelector('#about-section a[href*="docs.google.com"]');
        if (cvBtn && profile.cv_url) cvBtn.href = profile.cv_url;
      }

      // 2. Education
      if (Array.isArray(education) && education.length > 0) {
        var eduRow = document.querySelector("#resume-section .row:last-of-type");
        if (eduRow) {
          eduRow.innerHTML = education.map(function (e) {
            return '<div class="col-md-6"><div class="resume-wrap">' +
              '<span class="date">' + esc(e.period) + '</span>' +
              '<h2>' + esc(e.degree) + '</h2>' +
              '<span class="position">' + esc(e.institution) + '</span>' +
              '<p class="mt-3 mb-0">' + esc(e.description || "") + '</p>' +
              '</div></div>';
          }).join("");
        }
      }

      // 3. Skills (Cards + Pills)
      if (Array.isArray(skills) && skills.length > 0) {
        var cards = skills.filter(function (s) { return !s.is_pill; });
        var pills = skills.filter(function (s) { return s.is_pill; });
        var skillRow = document.querySelector("#skills-section .row:nth-of-type(2)");
        if (skillRow && cards.length > 0) {
          skillRow.innerHTML = cards.map(function (s) {
            return '<div class="col-md-4"><div class="skill-card"><div class="progress-wrap">' +
              '<h3><span>' + esc(s.name) + '</span></h3>' +
              '<p class="mb-0" style="font-size:0.86rem;">' + esc(s.description || "") + '</p>' +
              '</div></div></div>';
          }).join("");
        }
        var pillBox = document.querySelector("#skills-section .tech-pills");
        if (pillBox && pills.length > 0) {
          pillBox.innerHTML = pills.map(function (p) {
            return '<span class="tech-pill">' + esc(p.name) + '</span>';
          }).join("");
        }
      }

      // 4. Projects
      if (Array.isArray(projects) && projects.length > 0) {
        var projRow = document.querySelector("#projects-section .row:last-of-type");
        if (projRow) {
          projRow.innerHTML = projects.map(function (p) {
            var tagsHtml = (p.tags || []).map(function (t) {
              return '<span class="project-tag">' + esc(t) + '</span>';
            }).join("");
            var imgSrc = p.image_url || "assets/images/Project-1.png";
            var url = p.project_url || "#";
            return '<div class="col-md-4 mb-4"><div class="project-card">' +
              '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="project-thumb">' +
              '<img src="' + esc(imgSrc) + '" alt="' + esc(p.title) + '"></a>' +
              '<div class="project-body"><div class="project-tags">' + tagsHtml + '</div>' +
              '<h5><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.title) + '</a></h5>' +
              '<p class="project-desc">' + esc(p.description || "") + '</p>' +
              '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer" class="project-link">' +
              esc(p.link_label || "View Project") + ' &rarr;</a></div></div></div>';
          }).join("");
        }
      }

      // 5. Achievements
      if (Array.isArray(achievements) && achievements.length > 0) {
        var grid = document.querySelector("#achievements-section .gallery-grid");
        if (grid) {
          grid.innerHTML = achievements.map(function (a) {
            var imgSrc = a.image_url || "assets/images/BCS Certificate.png";
            return '<div class="gallery-item" data-category="' + esc(a.category) + '" ' +
              'onclick="openModal(\'' + esc(imgSrc) + '\', \'' + esc(a.title) + '\')">' +
              '<div class="gallery-thumb"><img src="' + esc(imgSrc) + '" alt="' + esc(a.title) + '">' +
              '<div class="gallery-overlay"><span>View</span></div></div>' +
              '<div class="gallery-caption"><span class="achievement-tag">' + esc(a.tag || a.category) + '</span>' +
              '<h5 class="achievement-title">' + esc(a.title) + '</h5></div></div>';
          }).join("");
        }
      }

      // 6. Services
      if (Array.isArray(services) && services.length > 0) {
        var srvRow = document.querySelector("#services-section .row:last-of-type");
        if (srvRow) {
          srvRow.innerHTML = services.map(function (s) {
            return '<div class="col-md-4 mb-4 text-center d-flex">' +
              '<a href="' + esc(s.link_url || "#") + '" class="services-1 w-100">' +
              '<span class="icon"><i class="' + esc(s.icon_class || "flaticon-ideas") + '"></i></span>' +
              '<div class="desc"><h3>' + esc(s.title) + '</h3>' +
              '<p>' + esc(s.description || "") + '</p></div></a></div>';
          }).join("");
        }
      }

      // 7. Counters
      if (Array.isArray(counters) && counters.length > 0) {
        var cntRow = document.querySelector("#section-counter .row");
        if (cntRow) {
          cntRow.innerHTML = counters.map(function (c) {
            return '<div class="col-sm-6 col-md-3 mb-3 d-flex justify-content-center counter-wrap">' +
              '<div class="block-18"><div class="text">' +
              '<strong class="number" data-number="' + esc(c.target_value) + '">' + esc(c.target_value) + '</strong>' +
              '<span>' + esc(c.label) + '</span></div></div></div>';
          }).join("");
        }
      }
    } catch (_) {
      // Graceful fallback: keep static HTML content if backend is offline
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", hydratePortfolio);
  } else {
    hydratePortfolio();
  }
})();

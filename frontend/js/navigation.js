/* Navigation: scroll progress bar, back-to-top button, mobile menu auto-close */
(function () {
  "use strict";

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

  document.querySelectorAll("#ftco-nav a.nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
      var navCollapse = document.getElementById("ftco-nav");
      if (navCollapse && navCollapse.classList.contains("show") && window.jQuery) {
        window.jQuery(navCollapse).collapse("hide");
      }
    });
  });
})();

/* Animations: hero role typewriter rotator */
(function () {
  "use strict";

  var roleTarget = document.getElementById("hero-role-rotator");
  if (!roleTarget) return;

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
})();

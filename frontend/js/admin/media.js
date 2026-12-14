/* CV & Media Manager Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};

  async function load() {
    var items = await window.AdminAPI.request("/api/admin/media");
    var tbody = document.getElementById("media-tbody");
    tbody.innerHTML = "";
    items.forEach(function (item) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td><td></td>";
      tr.children[0].textContent = item.file_name;
      tr.children[1].textContent = item.resource_type;
      var a = document.createElement("a");
      a.href = item.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "Open";
      a.style.color = "var(--gold)";
      tr.children[2].appendChild(a);

      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this media record?")) return;
        await window.AdminAPI.request("/api/admin/media/" + item.id, { method: "DELETE" });
        window.AdminAPI.toast("Media deleted.", "success");
        load();
      };
      tr.children[3].appendChild(delBtn);
      tbody.appendChild(tr);
    });
  }

  window.AdminModules.media = load;

  document.getElementById("media-form").addEventListener("submit", async function (e) {
    e.preventDefault();
    try {
      await window.AdminAPI.request("/api/admin/media", {
        method: "POST",
        body: {
          file_name: document.getElementById("med-name").value.trim(),
          public_id: document.getElementById("med-public-id").value.trim(),
          resource_type: document.getElementById("med-type").value,
          url: document.getElementById("med-url").value.trim()
        }
      });
      window.AdminAPI.toast("Media registered!", "success");
      document.getElementById("media-form").reset();
      load();
    } catch (err) {
      window.AdminAPI.toast(err.message, "error");
    }
  });

  // Interactive Photo Cropper
  var fileInput = document.getElementById("crop-file-input");
  var cropModal = document.getElementById("crop-modal");
  var canvas = document.getElementById("crop-canvas");
  var ctx = canvas ? canvas.getContext("2d") : null;
  var zoomInput = document.getElementById("crop-zoom");
  var img = null;
  var scale = 1;
  var rotation = 0;
  var offsetX = 0;
  var offsetY = 0;
  var dragging = false;
  var startX = 0;
  var startY = 0;
  var currentFileName = "cropped-photo.jpg";
  var targetInputId = null;

  window.openCropperFor = function (inputId, ratio) {
    targetInputId = inputId;
    if (ratio && canvas) {
      canvas.width = 600;
      canvas.height = Math.round(600 / ratio);
    }
    if (fileInput) {
      fileInput.value = "";
      fileInput.click();
    }
  };

  function drawCrop() {
    if (!ctx || !img) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#05070b";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(canvas.width / 2 + offsetX, canvas.height / 2 + offsetY);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(scale, scale);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  if (fileInput) {
    fileInput.addEventListener("click", function () { fileInput.value = ""; });
    fileInput.addEventListener("change", function (e) {
      var file = e.target.files[0];
      if (!file) return;
      currentFileName = file.name;
      var reader = new FileReader();
      reader.onload = function (ev) {
        img = new Image();
        img.onload = function () {
          scale = Math.min(canvas.width / img.width, canvas.height / img.height);
          zoomInput.value = scale.toFixed(2);
          rotation = 0;
          offsetX = 0;
          offsetY = 0;
          drawCrop();
          cropModal.classList.remove("hidden");
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  if (zoomInput) {
    zoomInput.addEventListener("input", function () {
      scale = parseFloat(zoomInput.value);
      drawCrop();
    });
  }

  document.getElementById("crop-rotate").addEventListener("click", function () {
    rotation = (rotation + 90) % 360;
    drawCrop();
  });

  document.querySelectorAll(".crop-ratio").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var r = parseFloat(btn.getAttribute("data-ratio"));
      canvas.width = 600;
      canvas.height = Math.round(600 / r);
      drawCrop();
    });
  });

  if (canvas) {
    canvas.addEventListener("mousedown", function (e) {
      dragging = true;
      startX = e.clientX - offsetX;
      startY = e.clientY - offsetY;
    });
    window.addEventListener("mousemove", function (e) {
      if (!dragging) return;
      offsetX = e.clientX - startX;
      offsetY = e.clientY - startY;
      drawCrop();
    });
    window.addEventListener("mouseup", function () { dragging = false; });
    canvas.addEventListener("wheel", function (e) {
      e.preventDefault();
      var delta = e.deltaY < 0 ? 0.08 : -0.08;
      scale = Math.min(3, Math.max(0.3, scale + delta));
      if (zoomInput) zoomInput.value = scale.toFixed(2);
      drawCrop();
    }, { passive: false });
  }

  document.getElementById("crop-cancel").addEventListener("click", function () {
    cropModal.classList.add("hidden");
  });

  document.getElementById("crop-apply").addEventListener("click", function () {
    var dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    if (targetInputId && document.getElementById(targetInputId)) {
      document.getElementById(targetInputId).value = dataUrl;
      targetInputId = null;
      cropModal.classList.add("hidden");
      window.AdminAPI.toast("Cropped image applied!", "success");
    } else {
      document.getElementById("med-name").value = currentFileName;
      document.getElementById("med-public-id").value = "local-" + Date.now();
      document.getElementById("med-type").value = "image";
      document.getElementById("med-url").value = dataUrl;
      cropModal.classList.add("hidden");
      window.AdminAPI.toast("Cropped! Click 'Save Media Record' to store it.", "success");
    }
  });
})();

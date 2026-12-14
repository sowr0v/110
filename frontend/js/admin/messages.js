/* Contact Messages Inbox Module */
(function () {
  "use strict";
  window.AdminModules = window.AdminModules || {};
  var allMessages = [];

  function render(items) {
    var tbody = document.getElementById("messages-tbody");
    tbody.innerHTML = "";
    items.forEach(function (m) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td></td><td></td><td></td><td></td><td></td>";
      tr.children[0].textContent = m.name + " (" + m.email + ")";
      tr.children[1].textContent = m.subject;
      tr.children[2].innerHTML = m.is_read
        ? '<span class="badge badge-read">Read</span>'
        : '<span class="badge badge-unread">Unread</span>';
      tr.children[3].textContent = new Date(m.created_at).toLocaleDateString();

      var viewBtn = document.createElement("button");
      viewBtn.className = "btn btn-secondary btn-sm";
      viewBtn.textContent = "View";
      viewBtn.onclick = async function () {
        alert("From: " + m.name + " <" + m.email + ">\nSubject: " + m.subject + "\n\n" + m.message);
        if (!m.is_read) {
          await window.AdminAPI.request("/api/admin/messages/" + m.id + "/read", { method: "PATCH" });
          load();
        }
      };

      var delBtn = document.createElement("button");
      delBtn.className = "btn btn-danger btn-sm";
      delBtn.style.marginLeft = "6px";
      delBtn.textContent = "Delete";
      delBtn.onclick = async function () {
        if (!confirm("Delete this message?")) return;
        await window.AdminAPI.request("/api/admin/messages/" + m.id, { method: "DELETE" });
        window.AdminAPI.toast("Message deleted.", "success");
        load();
      };
      tr.children[4].append(viewBtn, delBtn);
      tbody.appendChild(tr);
    });
  }

  async function load() {
    allMessages = await window.AdminAPI.request("/api/admin/messages");
    render(allMessages);
  }

  window.AdminModules.messages = load;

  document.getElementById("msg-search").addEventListener("input", function (e) {
    var q = e.target.value.toLowerCase();
    render(allMessages.filter(function (m) {
      return (m.name + m.email + m.subject + m.message).toLowerCase().includes(q);
    }));
  });
})();

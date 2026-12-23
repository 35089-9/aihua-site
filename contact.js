/*
 * aihua inquiry form — sxd25 integration.
 *
 * Each submission does two things at once:
 *   1. sends the inquiry to the site owner's QQ mailbox through FormSubmit;
 *   2. submits the inquiry to the class inquiry system with source = SITE_ID.
 *
 * Set SITE_ID to the teacher-assigned ID (sxd25-01 … sxd25-12).
 */
(function () {
  "use strict";

  var SITE_ID = "sxd25-09";
  var MY_EMAIL = "3508912539@qq.com";
  var ENDPOINT = "https://inquiry-proxy.cpu152650311.workers.dev/inquiry";

  var form = document.getElementById("inquiry-form");
  if (!form) return;

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var f = new FormData(form);
    var st = document.getElementById("inq-status");
    var btn = form.querySelector('button[type="submit"]');
    var payload = {
      name: String(f.get("name") || "").trim(),
      email: String(f.get("email") || "").trim(),
      company: String(f.get("company") || "").trim(),
      message: String(f.get("message") || "").trim()
    };
    var honey = String(f.get("_honey") || "");

    btn.disabled = true;
    form.setAttribute("aria-busy", "true");
    st.className = "inq-status is-sending";
    st.textContent = "Sending...";

    /* 1 · Send a copy to the owner's QQ mailbox through FormSubmit. */
    var p1 = fetch("https://formsubmit.co/ajax/" + encodeURIComponent(MY_EMAIL), {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        company: payload.company,
        message: payload.message,
        _subject: "网站询盘 · " + payload.name
      })
    }).then(function (response) {
      if (!response.ok) return { ok: false, message: "" };
      return response.json().then(function (body) {
        return { ok: !!body && String(body.success) === "true", message: (body && body.message) || "" };
      }).catch(function () { return { ok: false, message: "" }; });
    }).catch(function () { return { ok: false, message: "" }; });

    /* 2 · Submit the same inquiry to the class inquiry system. */
    var p2 = fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: SITE_ID,
        name: payload.name,
        email: payload.email,
        company: payload.company,
        message: payload.message,
        site_url: location.origin,
        page: location.pathname,
        _honey: honey
      })
    }).then(function (response) { return response.json(); }).catch(function () { return null; });

    Promise.all([p1, p2]).then(function (result) {
      var mail = result[0] || { ok: false };
      var j = result[1];
      if (j && j.success) {
        st.className = "inq-status is-success";
        st.textContent = "Thank you — your inquiry has been received.";
        form.reset();
      } else if (mail.ok) {
        st.className = "inq-status is-partial";
        st.textContent = "Your message reached the aihua inbox. The class inquiry system did not confirm — please try again later.";
      } else {
        st.className = "inq-status is-error";
        st.textContent = (j && j.message) || "Network error — please try again.";
      }
    }).catch(function () {
      st.className = "inq-status is-error";
      st.textContent = "Network error — please try again.";
    }).then(function () {
      btn.disabled = false;
      form.removeAttribute("aria-busy");
    });
  });
})();

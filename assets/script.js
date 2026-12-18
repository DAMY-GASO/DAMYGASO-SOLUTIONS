/* =========================================================
   DAMYGASO TECH - shared behaviour (optimised)
   ========================================================= */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var lang = params.get("lang") === "en" ? "en" : "sw";
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.setAttribute("lang", lang === "en" ? "en" : "sw");

    /* ---------- Language handling ---------- */
    function withLang(href, targetLang) {
      if (!href || href.indexOf("#") === 0 || /^https?:\/\//i.test(href) || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0 || href.indexOf("wa.me") > -1) {
        return href;
      }
      var url = new URL(href, window.location.href);
      url.searchParams.set("lang", targetLang);
      return url.pathname.split("/").pop() + "?" + url.searchParams.toString() + url.hash;
    }

    function applyLangToLinks(targetLang) {
      var links = document.querySelectorAll("a[href]");
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        var href = a.getAttribute("href");
        if (!href) continue;
        if (/^https?:\/\//i.test(href) || href.indexOf("mailto:") === 0 || href.indexOf("tel:") === 0 || href.indexOf("#") === 0) continue;
        a.setAttribute("href", withLang(href, targetLang));
      }
    }
    applyLangToLinks(lang);

    function syncFormFieldsForLang(activeLang) {
      var selects = document.querySelectorAll("select[data-sw], select[data-en]");
      for (var i = 0; i < selects.length; i++) {
        var el = selects[i];
        var isSw = el.hasAttribute("data-sw");
        el.disabled = (isSw && activeLang === "en") || (!isSw && activeLang === "sw");
      }
    }
    syncFormFieldsForLang(lang);

    function setLangButtons() {
      var btns = document.querySelectorAll("[data-lang-btn]");
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i];
        var isActive = btn.getAttribute("data-lang-btn") === lang;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
        if (!btn.hasAttribute("type")) btn.setAttribute("type", "button");
        btn.addEventListener("click", function () {
          var target = this.getAttribute("data-lang-btn");
          var url = new URL(window.location.href);
          url.searchParams.set("lang", target);
          var dest = url.pathname + "?" + url.searchParams.toString() + url.hash;
          if (this.closest(".lang-slider") && target !== lang) {
            // let the slider pill glide to the new side before the page reloads
            document.documentElement.setAttribute("data-lang", target);
            setTimeout(function () { window.location.href = dest; }, 300);
          } else {
            window.location.href = dest;
          }
        });
      }
    }
    setLangButtons();

    var langSelects = document.querySelectorAll("[data-lang-select]");
    for (var ls = 0; ls < langSelects.length; ls++) {
      langSelects[ls].value = lang;
      langSelects[ls].addEventListener("change", function () {
        var url = new URL(window.location.href);
        url.searchParams.set("lang", this.value);
        window.location.href = url.pathname + "?" + url.searchParams.toString() + url.hash;
      });
    }

    /* ---------- Mobile off-canvas menu ---------- */
    var burger = document.querySelector(".hamburger");
    var offcanvas = document.querySelector(".offcanvas");
    var backdrop = document.querySelector(".offcanvas-backdrop");
    var closeBtn = document.querySelector(".offcanvas-close");

    function setMenuState(open) {
      if (!burger || !offcanvas) return;
      burger.classList.toggle("is-open", open);
      offcanvas.classList.toggle("is-open", open);
      if (backdrop) backdrop.classList.toggle("is-open", open);
      document.body.style.overflow = open ? "hidden" : "";
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? (lang === "en" ? "Close menu" : "Funga menyu") : (lang === "en" ? "Open menu" : "Fungua menyu"));
      if ("inert" in offcanvas) offcanvas.inert = !open;
      offcanvas.setAttribute("aria-hidden", open ? "false" : "true");
    }
    function openMenu() {
      setMenuState(true);
      if (closeBtn) closeBtn.focus();
    }
    function closeMenu(returnFocus) {
      var wasOpen = offcanvas && offcanvas.classList.contains("is-open");
      setMenuState(false);
      if (returnFocus === true && wasOpen && burger) burger.focus();
    }
    if (burger && offcanvas) {
      setMenuState(false);
      burger.addEventListener("click", function () {
        offcanvas.classList.contains("is-open") ? closeMenu(true) : openMenu();
      });
      if (closeBtn) closeBtn.addEventListener("click", function () { closeMenu(true); });
      if (backdrop) backdrop.addEventListener("click", function () { closeMenu(true); });

      // keep keyboard focus inside the open menu
      offcanvas.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var f = offcanvas.querySelectorAll("a[href], button:not([disabled]), select, input");
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });

      var menuLinks = offcanvas.querySelectorAll("nav a");
      for (var m = 0; m < menuLinks.length; m++) {
        menuLinks[m].addEventListener("click", function () { closeMenu(false); });
      }
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && offcanvas && offcanvas.classList.contains("is-open")) closeMenu(true);
    });

    /* ---------- Active nav link ---------- */
    var current = window.location.pathname.split("/").pop() || "index.html";
    var allNavLinks = document.querySelectorAll(".nav-desktop > ul > li > a, .offcanvas nav > ul > li > a");
    for (var i = 0; i < allNavLinks.length; i++) {
      var a = allNavLinks[i];
      var href = (a.getAttribute("href") || "").split("?")[0];
      if (href === current || (current === "" && href === "index.html")) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
    }

    /* ---------- FAQ accordion ---------- */
    var faqItems = document.querySelectorAll(".faq-item");
    function syncFaq(item) {
      var btn = item.querySelector(".faq-q");
      if (btn) btn.setAttribute("aria-expanded", item.classList.contains("is-open") ? "true" : "false");
    }
    for (var fi = 0; fi < faqItems.length; fi++) {
      (function (item, n) {
        var q = item.querySelector(".faq-q");
        if (!q) return;                       // <details> items need no script
        var ans = item.querySelector(".faq-a");
        if (ans) {
          if (!ans.id) ans.id = "faq-a-" + n;
          q.setAttribute("aria-controls", ans.id);
        }
        if (!q.hasAttribute("type")) q.setAttribute("type", "button");
        syncFaq(item);
        q.addEventListener("click", function () {
          var wasOpen = item.classList.contains("is-open");
          for (var j = 0; j < faqItems.length; j++) {
            faqItems[j].classList.remove("is-open");
            syncFaq(faqItems[j]);
          }
          if (!wasOpen) { item.classList.add("is-open"); syncFaq(item); }
        });
      })(faqItems[fi], fi);
    }

    /* ---------- Scroll reveal ---------- */
    var revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealEls.length) {
      var io = new IntersectionObserver(function (entries) {
        for (var i = 0; i < entries.length; i++) {
          var entry = entries[i];
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      }, { threshold: 0.15 });
      for (var i = 0; i < revealEls.length; i++) {
        io.observe(revealEls[i]);
      }
    } else {
      for (var i = 0; i < revealEls.length; i++) {
        revealEls[i].classList.add("is-visible");
      }
    }

    /* ---------- Forms ---------- */
    var forms = document.querySelectorAll("form[data-demo-form]");
    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var successBox = this.parentElement.querySelector(".form-success");

        var get = function (n) {
          var els = this.querySelectorAll("[name='" + n + "']");
          for (var i = 0; i < els.length; i++) {
            if (!els[i].disabled) return (els[i].value || "").trim();
          }
          return els.length ? (els[0].value || "").trim() : "";
        }.bind(this);

        var name = get("name");
        var phone = get("phone");
        var email = get("email");
        var service = get("service");
        var details = get("details") || get("message");

        var en = lang === "en";
        var lines = [en ? "Hello DamyGaso Tech, I would like to request a service:" : "Habari Damygaso Tech, naomba huduma:"];
        if (name) lines.push((en ? "Name: " : "Jina: ") + name);
        if (phone) lines.push((en ? "Phone: " : "Simu: ") + phone);
        if (email) lines.push("Email: " + email);
        if (service) lines.push((en ? "Service: " : "Huduma: ") + service);
        if (details) lines.push((en ? "Details: " : "Maelezo: ") + details);
        var waMessage = lines.join("\n");

        var waNumber = "255743322107";
        var waLink = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(waMessage);

        if (successBox) {
          successBox.setAttribute("role", "status");
          successBox.classList.add("is-visible");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        this.reset();

        // Fungua WhatsApp mara moja
        window.open(waLink, "_blank");
      });
    }

    /* ---------- Careers: application form -> WhatsApp ---------- */
    var roleLinks = document.querySelectorAll("[data-role]");
    for (var r = 0; r < roleLinks.length; r++) {
      roleLinks[r].addEventListener("click", function () {
        var key = this.getAttribute("data-role");
        var opts = document.querySelectorAll("form[data-job-form] select[name='role'] option");
        for (var o = 0; o < opts.length; o++) {
          if (opts[o].getAttribute("data-key") === key) opts[o].selected = true;
        }
      });
    }
    var jobForms = document.querySelectorAll("form[data-job-form]");
    for (var jf = 0; jf < jobForms.length; jf++) {
      jobForms[jf].addEventListener("submit", function (e) {
        e.preventDefault();
        var form = this;
        var successBox = form.parentElement.querySelector(".form-success");
        var pick = function (n) {
          var els = form.querySelectorAll("[name='" + n + "']");
          for (var i = 0; i < els.length; i++) { if (!els[i].disabled) return (els[i].value || "").trim(); }
          return "";
        };
        var en = lang === "en";
        var lines = [en ? "Hello DamyGaso Tech, I would like us to partner." : "Habari DamyGaso Tech, ningependa tushirikiane."];
        if (pick("role")) lines.push((en ? "Partnership on: " : "Ushirikiano kwenye: ") + pick("role"));
        if (pick("type")) lines.push((en ? "Type: " : "Aina: ") + pick("type"));
        if (pick("name")) lines.push((en ? "Name: " : "Jina: ") + pick("name"));
        if (pick("phone")) lines.push((en ? "Phone: " : "Simu: ") + pick("phone"));
        if (pick("email")) lines.push("Email: " + pick("email"));
        if (pick("link")) lines.push("Portfolio: " + pick("link"));
        if (pick("message")) lines.push((en ? "What I bring: " : "Ninacholeta: ") + pick("message"));
        var waLink = "https://wa.me/255743322107?text=" + encodeURIComponent(lines.join("\n"));
        if (successBox) {
          successBox.setAttribute("role", "status");
          successBox.classList.add("is-visible");
          successBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        form.reset();
        window.open(waLink, "_blank");
      });
    }

    /* ---------- Desktop dropdowns (hover/focus via CSS; tap support for touch screens) ---------- */
    var dropdowns = document.querySelectorAll(".has-dropdown");
    function closeDropdowns(except) {
      for (var d = 0; d < dropdowns.length; d++) {
        if (dropdowns[d] !== except) {
          dropdowns[d].classList.remove("open");
          var t = dropdowns[d].querySelector(":scope > a");
          if (t) t.setAttribute("aria-expanded", "false");
        }
      }
    }
    for (var d = 0; d < dropdowns.length; d++) {
      (function (li) {
        var trigger = li.querySelector(":scope > a");
        li.addEventListener("mouseenter", function () { trigger.setAttribute("aria-expanded", "true"); });
        li.addEventListener("mouseleave", function () { if (!li.classList.contains("open")) trigger.setAttribute("aria-expanded", "false"); });
        li.addEventListener("focusin", function () { trigger.setAttribute("aria-expanded", "true"); });
        li.addEventListener("focusout", function (e) { if (!li.contains(e.relatedTarget)) trigger.setAttribute("aria-expanded", "false"); });
        trigger.addEventListener("click", function (e) {
          // On touch devices the first tap opens the menu, the second tap follows the link
          if (window.matchMedia("(hover: none)").matches && !li.classList.contains("open")) {
            e.preventDefault();
            closeDropdowns(li);
            li.classList.add("open");
            trigger.setAttribute("aria-expanded", "true");
          }
        });
      })(dropdowns[d]);
    }
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".has-dropdown")) closeDropdowns(null);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeDropdowns(null); });

    /* ---------- Scroll progress bar, back-to-top, header shadow (one rAF-throttled handler) ---------- */
    var header = document.querySelector(".site-header");
    var bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var toTop = document.createElement("button");
    toTop.className = "to-top";
    toTop.type = "button";
    toTop.setAttribute("aria-label", lang === "en" ? "Back to top" : "Rudi juu");
    toTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(toTop);

    // Layout numbers are cached and refreshed only when the page size changes,
    // so the scroll handler never forces a synchronous reflow.
    var maxScroll = 0, viewH = 0, ticking = false;
    function measure() {
      viewH = window.innerHeight;
      maxScroll = Math.max(document.documentElement.scrollHeight - viewH, 0);
    }
    function onScroll() {
      var y = window.pageYOffset;
      bar.style.transform = "scaleX(" + (maxScroll > 0 ? Math.min(y / maxScroll, 1) : 0) + ")";
      if (header) header.classList.toggle("scrolled", y > 8);
      toTop.classList.toggle("show", y > 600);
      ticking = false;
    }
    function requestUpdate() {
      if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
    }
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", function () {
      window.requestAnimationFrame(function () { measure(); onScroll(); });
    }, { passive: true });
    window.addEventListener("load", function () {
      window.requestAnimationFrame(function () { measure(); onScroll(); });
    });
    if ("ResizeObserver" in window) {
      new ResizeObserver(function () {
        window.requestAnimationFrame(function () { measure(); onScroll(); });
      }).observe(document.body);
    }
    // first measurement happens in a frame, after the browser has laid the page out
    window.requestAnimationFrame(function () { measure(); onScroll(); });
  });
})();
/* ---------- DamyGaso Tech Academy: loader + coming soon overlay ---------- */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var triggers = document.querySelectorAll("[data-academy]");
    if (!triggers.length) return;
    var en = document.documentElement.getAttribute("data-lang") === "en";
    var T = function (sw, e) { return '<span data-sw>' + sw + '</span><span data-en>' + e + '</span>'; };
    var topics = [["Misingi ya Teknolojia ya Computer","Computer Technology Fundamentals"],["Video Editing","Video Editing"],["Ujuzi wa Ofisi","Office Skills"],["Content Creation","Content Creation"],["Graphic Designing","Graphic Design"],["Database","Database"],["Networking","Networking"],["Web na Software","Web and Software"],["Security","Security"]];
    var chips = topics.map(function (t) { return "<span>" + T(t[0], t[1]) + "</span>"; }).join("");
    var wa = "https://wa.me/255743322107?text=" + encodeURIComponent(en
      ? "Hello DamyGaso Tech, please notify me when DamyGaso Tech Academy opens. I am interested in: "
      : "Habari DamyGaso Tech, nijulishe DamyGaso Tech Academy itakapofunguliwa. Nina nia ya kujifunza: ");
    var corp = "https://wa.me/255743322107?text=" + encodeURIComponent(en
      ? "Hello DamyGaso Tech, I would like staff training at our office. Company: "
      : "Habari DamyGaso Tech, naomba mafunzo ya wafanyakazi kwenye ofisi yetu. Kampuni: ");
    var ov = document.createElement("div");
    ov.className = "ac-overlay";
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "DamyGaso Tech Academy");
    ov.innerHTML =
      '<div class="ac-card">' +
      '<button type="button" class="ac-close" aria-label="' + (en ? "Close" : "Funga") + '">&times;</button>' +
      '<img class="ac-logo" src="assets/images/logo-white-80.webp" alt="" width="64" height="64" onerror="this.style.display=\'none\'">' +
      '<div class="ac-loading" role="status"><h2>DamyGaso Tech Academy</h2>' +
      '<p>' + T("Inaandaa mafunzo ya teknolojia...", "Preparing technology training...") + '</p><div class="ac-bar"><i></i></div></div>' +
      '<div class="ac-soon"><p class="eyebrow" style="justify-content:center;color:#8FC1FF">DAMYGASO TECH ACADEMY</p>' +
      '<div class="ac-big">' + T("Inakuja hivi karibuni", "Coming soon") + '</div>' +
      '<p>' + T("Academy ya watu binafsi inaandaliwa. Mada za kwanza:", "The public Academy is being prepared. First topics:") + '</p>' +
      '<div class="ac-chips">' + chips + '</div>' +
      '<p class="ac-note">' + T("Mafunzo kwa kampuni yanapatikana sasa: tunakuja ofisini kwako.", "Company training is available now: we come to your office.") + '</p>' +
      '<div class="ac-actions"><a class="btn btn-primary" href="' + corp + '" target="_blank" rel="noopener">' + T("Omba mafunzo kwa kampuni yako", "Request training for your company") + '</a>' +
      '<a class="btn btn-outline" href="' + wa + '" target="_blank" rel="noopener">' + T("Nijulishe itakapofunguliwa", "Notify me when it opens") + '</a>' +
      '<button type="button" class="btn btn-outline ac-dismiss">' + T("Funga", "Close") + '</button></div></div></div>';
    document.body.appendChild(ov);

    var timer = null, last = null, reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var closeBtn = ov.querySelector(".ac-close");
    function open(e) {
      if (e) e.preventDefault();
      last = document.activeElement;
      ov.setAttribute("data-phase", reduce ? "soon" : "load");
      ov.classList.add("is-open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
      clearTimeout(timer);
      if (!reduce) timer = setTimeout(function () { ov.setAttribute("data-phase", "soon"); }, 2500);
    }
    function close() {
      clearTimeout(timer);
      ov.classList.remove("is-open");
      document.body.style.overflow = "";
      if (last && last.focus) last.focus();
    }
    for (var i = 0; i < triggers.length; i++) triggers[i].addEventListener("click", open);
    closeBtn.addEventListener("click", close);
    ov.querySelector(".ac-dismiss").addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.addEventListener("keydown", function (e) {
      if (!ov.classList.contains("is-open")) return;
      if (e.key === "Escape") { close(); return; }
      if (e.key === "Tab") {
        var f = ov.querySelectorAll("a[href], button");
        var vis = []; for (var k = 0; k < f.length; k++) if (f[k].offsetParent !== null) vis.push(f[k]);
        if (!vis.length) return;
        var first = vis[0], lastEl = vis[vis.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastEl.focus(); }
        else if (!e.shiftKey && document.activeElement === lastEl) { e.preventDefault(); first.focus(); }
      }
    });
  });
})();


/* ---- Scroll reveal: cards slide in from alternating sides ---- */
(function () {
  var main = document.querySelector('main');
  if (!main || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SEL = '.card, .tr-card, .form-card, .sc-card, .pk-card, .pz-card, .pz-ren-item, .path-tile, .testi-card, .care-mini, .team-card, .contact-card, .pay-item, .work-card, .design-card';
  var els = [].slice.call(main.querySelectorAll(SEL)).filter(function (el) {
    if (el.closest('.page-hero')) return false;
    return !(el.parentElement && el.parentElement.closest(SEL));
  });
  if (!els.length) return;
  document.documentElement.classList.add('rv-on');
  els.forEach(function (el, i) { el.classList.add('rv', i % 2 === 0 ? 'rv-l' : 'rv-r'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      io.unobserve(el);
      el.classList.add('rv-in');
      setTimeout(function () { el.classList.remove('rv', 'rv-l', 'rv-r', 'rv-in'); }, 1000);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  els.forEach(function (el) { io.observe(el); });
})();

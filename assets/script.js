/* =========================================================
   DAMYGASO TECH — shared behaviour (optimised)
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
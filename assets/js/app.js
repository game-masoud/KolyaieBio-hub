(function () {
  "use strict";

  // Crisp, zero-dependency inline SVG icons
  var ICONS = {
    telegram:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21.8 4.2 3.1 11.4c-1.1.4-1.1 1.7 0 2.1l4.8 1.6 1.8 5.4c.3.9 1.4 1.1 2.1.4l2.7-2.6 4.7 3.5c.8.6 1.9.1 2.1-.9L23.5 5.9c.2-1.2-.6-2.1-1.7-1.7z"/>' +
      '<path d="m7.9 15.1 9.6-6.2"/></svg>',
    instagram:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="3" y="3" width="18" height="18" rx="5"/>' +
      '<circle cx="12" cy="12" r="4"/>' +
      '<circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"/></svg>',
    aparat:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"/>' +
      '<circle cx="12" cy="8.2" r="1.8"/>' +
      '<circle cx="12" cy="15.8" r="1.8"/>' +
      '<circle cx="8.2" cy="12" r="1.8"/>' +
      '<circle cx="15.8" cy="12" r="1.8"/></svg>',
    youtube:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="2.5" y="5" width="19" height="14" rx="4"/>' +
      '<polygon points="10,9.3 15.5,12 10,14.7" fill="currentColor" stroke="none"/></svg>',
    book:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>' +
      '<path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    award:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="8" r="5"/>' +
      '<path d="M8.5 12.2 7 22l5-2.8L17 22l-1.5-9.8"/></svg>',
    chart:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M3 3v18h18"/>' +
      '<path d="M8 16v-5M13 16V8M18 16v-3"/></svg>',
    arrowLeft:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    chevronDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="6 9 12 15 18 9"/></svg>',
    sparkle:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/></svg>',
    send:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/></svg>',
    fileDown:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>' +
      '<polyline points="14 2 14 8 20 8"/>' +
      '<path d="M12 18v-6M9.5 15.5 12 18l2.5-2.5"/></svg>',
    copy:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>' +
      '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
  };

  var PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  function toPersianDigits(num) {
    return String(num).replace(/\d/g, function (d) { return PERSIAN_DIGITS[Number(d)]; });
  }

  function safeUrl(raw) {
    if (!raw || typeof raw !== "string") return "#";
    var trimmed = raw.trim();
    if (trimmed === "#") return "#";
    try {
      var parsed = new URL(trimmed, window.location.origin);
      if (
        parsed.protocol === "https:" ||
        parsed.protocol === "http:" ||
        parsed.protocol === "mailto:" ||
        parsed.protocol === "tel:"
      ) {
        return trimmed;
      }
    } catch (e) {}
    return "#";
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function iconNode(name, className) {
    var wrap = el("span", className || "");
    wrap.innerHTML = ICONS[name] || ICONS.book;
    return wrap;
  }

  var toastTimer = null;
  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2600);
  }

  function bindComingSoon(anchor, url) {
    if (url === "#") {
      anchor.addEventListener("click", function (ev) {
        ev.preventDefault();
        showToast("لینک این بخش به‌زودی منتشر می‌شود");
      });
    } else {
      anchor.target = "_blank";
      anchor.rel = "noopener noreferrer";
    }
  }

  var canonicalSiteUrl = "https://kolyaiebio.ir";

  function renderProfile(profile, site) {
    if (site && site.url) {
      canonicalSiteUrl = site.url;
    }

    var topHandle = document.getElementById("top-handle");
    if (topHandle && profile && profile.handle) {
      topHandle.textContent = profile.handle;
    }

    var avatar = document.getElementById("profile-avatar");
    if (avatar && profile) {
      if (profile.avatar) avatar.src = profile.avatar;
      if (profile.avatarAlt) avatar.alt = profile.avatarAlt;
    }

    var nameEl = document.getElementById("profile-name");
    if (nameEl && profile && profile.name) {
      nameEl.textContent = "";
      nameEl.appendChild(document.createTextNode(profile.name));
      if (profile.nameSuffix) {
        nameEl.appendChild(document.createTextNode(" "));
        var sep = el("span", "name-sep", "|");
        sep.setAttribute("aria-hidden", "true");
        nameEl.appendChild(sep);
        nameEl.appendChild(document.createTextNode(" "));
        nameEl.appendChild(el("span", "name-suffix", profile.nameSuffix));
      }
    }

    var taglineEl = document.getElementById("profile-tagline");
    if (taglineEl && profile && profile.tagline) {
      taglineEl.textContent = profile.tagline;
    }

    var bioEl = document.getElementById("profile-bio");
    if (bioEl && profile) {
      if (Array.isArray(profile.bioLines) && profile.bioLines.length > 0) {
        bioEl.textContent = "";
        profile.bioLines.forEach(function (line) {
          bioEl.appendChild(el("span", "bio-line", line));
        });
      } else if (profile.bio) {
        bioEl.textContent = profile.bio;
      }
    }

    var footerCopy = document.getElementById("footer-copy");
    if (footerCopy && site && site.footerText) {
      footerCopy.textContent = site.footerText;
    }

    var footerDomain = document.getElementById("footer-domain");
    if (footerDomain && site) {
      footerDomain.textContent = site.domainLabel || "kolyaiebio.ir";
      footerDomain.href = safeUrl(canonicalSiteUrl);
    }
  }

  function renderPrimaryLinks(section) {
    var heading = document.getElementById("primary-heading");
    var container = document.getElementById("primary-links");
    if (!container || !section || !Array.isArray(section.items)) return;

    if (heading && section.sectionTitle) heading.textContent = section.sectionTitle;
    container.textContent = "";

    var frag = document.createDocumentFragment();
    section.items.forEach(function (item) {
      var href = safeUrl(item.url);
      var card = el("a", "link-card" + (item.featured ? " is-featured" : ""));
      card.href = href;
      bindComingSoon(card, href);

      card.appendChild(iconNode(item.icon, "link-icon-box"));

      var body = el("div", "link-body");
      var titleRow = el("div", "link-title-row");
      titleRow.appendChild(el("span", "link-title", item.title || ""));
      if (item.badge) {
        titleRow.appendChild(el("span", "gold-badge", item.badge));
      }
      body.appendChild(titleRow);

      if (item.handle) {
        var handleRow = el("div", "link-handle-row");
        var handle = el("span", "link-handle", item.handle);
        handle.dir = "ltr";
        handleRow.appendChild(handle);
        body.appendChild(handleRow);
      }

      if (item.subtitle) {
        body.appendChild(el("p", "link-subtitle", item.subtitle));
      }
      card.appendChild(body);

      card.appendChild(iconNode("arrowLeft", "link-arrow"));
      frag.appendChild(card);
    });

    container.appendChild(frag);
  }

  function renderResources(section) {
    var heading = document.getElementById("resources-heading");
    var container = document.getElementById("resource-categories");
    if (!container || !section || !Array.isArray(section.categories)) return;

    if (heading && section.sectionTitle) heading.textContent = section.sectionTitle;
    container.textContent = "";

    var frag = document.createDocumentFragment();
    section.categories.forEach(function (cat, idx) {
      var items = Array.isArray(cat.items) ? cat.items : [];
      var panelId = "resource-panel-" + (cat.id || idx);
      var isOpen = Boolean(cat.defaultOpen);

      var card = el("div", "accordion-card");
      card.setAttribute("data-open", isOpen ? "true" : "false");

      var trigger = el("button", "accordion-trigger");
      trigger.type = "button";
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      trigger.setAttribute("aria-controls", panelId);

      trigger.appendChild(iconNode(cat.icon, "accordion-icon"));

      var head = el("span", "accordion-heading");
      head.appendChild(el("span", "accordion-title", cat.title || ""));
      if (cat.subtitle) {
        head.appendChild(el("span", "accordion-subtitle", cat.subtitle));
      }
      trigger.appendChild(head);

      var meta = el("span", "accordion-meta");
      if (items.length > 0) {
        meta.appendChild(el("span", "count-chip", toPersianDigits(items.length)));
      }
      meta.appendChild(iconNode("chevronDown", "accordion-chevron"));
      trigger.appendChild(meta);

      var panelWrap = el("div", "accordion-panel-wrap");
      panelWrap.id = panelId;
      panelWrap.setAttribute("role", "region");

      var panelInner = el("div", "accordion-panel-inner");
      var list = el("div", "resource-list");

      items.forEach(function (res) {
        var isDisabled = Boolean(res.disabled);
        var href = isDisabled ? "" : safeUrl(res.url);
        var row = el(isDisabled ? "div" : "a", "resource-item" + (isDisabled ? " is-disabled" : ""));
        if (isDisabled) {
          row.setAttribute("aria-disabled", "true");
        } else {
          row.href = href;
          bindComingSoon(row, href);
        }

        row.appendChild(el("span", "resource-dot"));

        var body = el("div", "resource-body");
        var tRow = el("div", "resource-title-row");
        tRow.appendChild(el("span", "resource-title", res.title || ""));
        if (res.badge) {
          tRow.appendChild(el("span", "gold-badge" + (isDisabled ? " is-muted" : ""), res.badge));
        }
        body.appendChild(tRow);

        if (res.subtitle) {
          body.appendChild(el("p", "resource-subtitle", res.subtitle));
        }
        row.appendChild(body);
        if (isDisabled) {
          var spacer = el("span", "resource-arrow resource-arrow-spacer");
          spacer.setAttribute("aria-hidden", "true");
          row.appendChild(spacer);
        } else {
          row.appendChild(iconNode("arrowLeft", "resource-arrow"));
        }

        list.appendChild(row);
      });

      panelInner.appendChild(list);
      panelWrap.appendChild(panelInner);

      trigger.addEventListener("click", function () {
        var openNow = card.getAttribute("data-open") === "true";
        var next = !openNow;
        card.setAttribute("data-open", next ? "true" : "false");
        trigger.setAttribute("aria-expanded", next ? "true" : "false");
      });

      card.appendChild(trigger);
      card.appendChild(panelWrap);
      frag.appendChild(card);
    });

    container.appendChild(frag);
  }

  function renderContactCard(contact) {
    var heading = document.getElementById("contact-heading");
    var mount = document.getElementById("contact-card-mount");
    if (!mount || !contact) return;

    if (heading && contact.sectionTitle) heading.textContent = contact.sectionTitle;
    mount.textContent = "";

    var href = safeUrl(contact.url);
    var card = el("div", "contact-card");

    if (contact.eyebrow) {
      var eyebrow = el("div", "contact-eyebrow");
      eyebrow.appendChild(iconNode("sparkle"));
      eyebrow.appendChild(document.createTextNode(contact.eyebrow));
      card.appendChild(eyebrow);
    }

    card.appendChild(el("h3", "contact-title", contact.title || ""));
    if (contact.subtitle) {
      card.appendChild(el("p", "contact-subtitle", contact.subtitle));
    }

    var footer = el("div", "contact-footer");
    if (contact.handle) {
      var handleBtn = el("button", "contact-handle contact-handle-btn");
      handleBtn.type = "button";
      handleBtn.dir = "ltr";
      handleBtn.setAttribute("aria-label", "کپی آیدی " + contact.handle);
      handleBtn.title = "کپی آیدی";
      handleBtn.appendChild(iconNode("copy", "handle-copy-icon"));
      handleBtn.appendChild(el("span", "", contact.handle));
      handleBtn.addEventListener("click", function () {
        copyText(contact.handle, "آیدی کپی شد");
      });
      footer.appendChild(handleBtn);
    }

    var cta = el("a", "contact-cta");
    cta.href = href;
    bindComingSoon(cta, href);
    cta.appendChild(iconNode("send"));
    cta.appendChild(document.createTextNode(contact.cta || "ارسال پیام"));
    footer.appendChild(cta);

    card.appendChild(footer);

    if (contact.portfolioEnabled !== false && contact.portfolioUrl && contact.portfolioCta) {
      var pHref = safeUrl(contact.portfolioUrl);
      var pBtn = el("a", "contact-secondary-cta");
      pBtn.href = pHref;
      bindComingSoon(pBtn, pHref);
      pBtn.appendChild(iconNode("fileDown"));
      pBtn.appendChild(document.createTextNode(contact.portfolioCta));
      card.appendChild(pBtn);
    }

    mount.appendChild(card);
  }

  function initThemeToggle() {
    var btn = document.getElementById("theme-toggle");
    var meta = document.getElementById("meta-theme-color");
    if (!btn) return;

    btn.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme") || "dark";
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      if (meta) meta.setAttribute("content", next === "light" ? "#F4F1EA" : "#0F1E36");
      try {
        localStorage.setItem("kolyaiebio-theme", next);
      } catch (e) {}
    });
  }

  function getShareUrl() {
    var origin = window.location.origin;
    if (origin && /^https?:\/\//.test(origin) && !/localhost|127\.0\.0\.1/.test(origin)) {
      return window.location.href.split("#")[0];
    }
    return canonicalSiteUrl;
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(
        function () { showToast(successMsg); },
        function () {
          showToast(fallbackCopy(text) ? successMsg : "امکان کپی خودکار وجود نداشت");
        }
      );
    } else {
      showToast(fallbackCopy(text) ? successMsg : "امکان کپی خودکار وجود نداشت");
    }
  }

  function initUtilities() {
    var copyBtn = document.getElementById("copy-link-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        copyText(getShareUrl(), "لینک صفحه با موفقیت کپی شد");
      });
    }

    var showQrBtn = document.getElementById("show-qr-btn");
    var qrModal = document.getElementById("qr-modal");
    var closeQrBtn = document.getElementById("close-qr-btn");
    var doneQrBtn = document.getElementById("qr-done-btn");
    var downloadQrBtn = document.getElementById("download-qr-btn");
    var qrContainer = document.getElementById("qr-svg-container");
    var qrUrlLabel = document.getElementById("qr-url-label");
    var lastFocused = null;

    function openQrModal() {
      if (!qrModal || !qrContainer || !window.QRCodeLocal) return;
      var url = getShareUrl();
      lastFocused = document.activeElement;
      qrContainer.innerHTML = window.QRCodeLocal.renderSVG(url, {
        margin: 2,
        dark: "#0F1E36",
        light: "#FFFFFF"
      });
      if (qrUrlLabel) qrUrlLabel.textContent = url;
      qrModal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeQrBtn) closeQrBtn.focus();
    }

    function closeQrModal() {
      if (!qrModal) return;
      qrModal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    if (showQrBtn) showQrBtn.addEventListener("click", openQrModal);
    if (closeQrBtn) closeQrBtn.addEventListener("click", closeQrModal);
    if (doneQrBtn) doneQrBtn.addEventListener("click", closeQrModal);

    if (qrModal) {
      qrModal.addEventListener("click", function (ev) {
        if (ev.target === qrModal) closeQrModal();
      });
    }

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && qrModal && !qrModal.hidden) {
        closeQrModal();
      }
    });

    if (downloadQrBtn) {
      downloadQrBtn.addEventListener("click", function () {
        if (!window.QRCodeLocal) return;
        try {
          var canvas = window.QRCodeLocal.renderToCanvas(getShareUrl(), 800, {
            margin: 4,
            dark: "#0F1E36",
            light: "#FFFFFF"
          });
          var link = document.createElement("a");
          link.download = "kolyaiebio-qr.png";
          link.href = canvas.toDataURL("image/png");
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          showToast("تصویر QR با کیفیت بالا دانلود شد");
        } catch (e) {
          showToast("خطا در تولید تصویر QR");
        }
      });
    }
  }

  function loadData() {
    var errorEl = document.getElementById("load-error");
    fetch("data/links.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (errorEl) errorEl.hidden = true;
        renderProfile(data.profile, data.site);
        renderPrimaryLinks(data.primaryLinks);
        renderResources(data.resourceCategories);
        renderContactCard(data.contactCard);

        // Apply default theme only if user has no saved preference
        try {
          var saved = localStorage.getItem("kolyaiebio-theme");
          if (!saved && data.site && (data.site.defaultTheme === "light" || data.site.defaultTheme === "dark")) {
            document.documentElement.setAttribute("data-theme", data.site.defaultTheme);
          }
        } catch (e) {}
      })
      .catch(function () {
        if (errorEl) {
          errorEl.textContent = "خطا در بارگذاری فایل data/links.json. لطفاً صفحه را از طریق سرور HTTP اجرا کنید.";
          errorEl.hidden = false;
        }
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initUtilities();
    loadData();
  });
})();

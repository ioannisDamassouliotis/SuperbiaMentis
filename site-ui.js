/**
 * SUPERBIA MENTIS — GLOBAL UI CONTROLLER
 * Powers across all 6 pages:
 *  1. Responsive SM-themed Burger Menu & Glass Drawer (<= 1080px: tablets, iPads & phones)
 *  2. Floating Blue "Back to Top" Arrow Button (bottom-right, hidden at page top)
 */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. RESPONSIVE BURGER MENU & GLASS DRAWER
     ------------------------------------------------------------------------ */
  function initBurgerMenu() {
    const header = document.getElementById("siteHeader");
    const inner = header && header.querySelector(".site-header__inner");
    const nav = inner && inner.querySelector(".site-nav");
    const channelControl =
      document.getElementById("navChannelSplit") || document.getElementById("navTwitchBtn");
    if (!header || !inner || !nav || !channelControl) return;

    // Group Channel Split Pill + Burger toggle on the right side of the trapezoid bar
    const actions = document.createElement("div");
    actions.className = "header-actions";
    channelControl.parentNode.insertBefore(actions, channelControl);
    actions.appendChild(channelControl);

    const burgerBtn = document.createElement("button");
    burgerBtn.type = "button";
    burgerBtn.className = "burger-btn";
    burgerBtn.setAttribute("aria-label", "Open navigation menu");
    burgerBtn.setAttribute("aria-expanded", "false");
    burgerBtn.setAttribute("aria-controls", "mobileNavDrawer");
    burgerBtn.innerHTML = `
      <span class="burger-btn__line"></span>
      <span class="burger-btn__line"></span>
      <span class="burger-btn__line"></span>
    `;
    actions.appendChild(burgerBtn);

    // Build SM-themed glass dropdown drawer mirroring the page's nav links
    const drawer = document.createElement("div");
    drawer.id = "mobileNavDrawer";
    drawer.className = "mobile-drawer";
    drawer.setAttribute("aria-hidden", "true");

    const backdrop = document.createElement("div");
    backdrop.className = "mobile-drawer__backdrop";
    backdrop.setAttribute("aria-hidden", "true");

    const panel = document.createElement("nav");
    panel.className = "mobile-drawer__panel";
    panel.setAttribute("aria-label", "Mobile Navigation");

    function syncDrawerLinks() {
      panel.innerHTML = "";
      const links = Array.from(nav.querySelectorAll(".site-nav__link"));
      links.forEach((orig) => {
        const clone = document.createElement("a");
        clone.href = orig.getAttribute("href");
        clone.className = `mobile-drawer__link${orig.classList.contains("is-current") ? " is-current" : ""}`;
        clone.innerHTML = `
          <span class="mobile-drawer__dot" aria-hidden="true"></span>
          <span>${orig.textContent.trim()}</span>
          <svg class="mobile-drawer__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6" />
          </svg>
        `;
        clone.addEventListener("click", () => setOpen(false));
        panel.appendChild(clone);
      });
    }

    drawer.appendChild(panel);
    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    let isOpen = false;

    function setOpen(next) {
      isOpen = Boolean(next);
      if (isOpen) syncDrawerLinks(); // Keeps post.html's dynamic active link synced!
      burgerBtn.classList.toggle("is-open", isOpen);
      burgerBtn.setAttribute("aria-expanded", String(isOpen));
      burgerBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      drawer.classList.toggle("is-open", isOpen);
      drawer.setAttribute("aria-hidden", String(!isOpen));
      backdrop.classList.toggle("is-open", isOpen);
    }

    burgerBtn.addEventListener("click", () => setOpen(!isOpen));
    backdrop.addEventListener("click", () => setOpen(false));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isOpen) setOpen(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1080 && isOpen) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     2. FLOATING BLUE "BACK TO TOP" ARROW BUTTON (BOTTOM-RIGHT)
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.id = "backToTopBtn";
    btn.setAttribute("aria-label", "Back to top");
    btn.title = "Back to top";
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 19V5m0 0-6 6m6-6 6 6" />
      </svg>
    `;

    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    document.body.appendChild(btn);

    let ticking = false;
    function updateVisibility() {
      ticking = false;
      const show = window.scrollY > 140;
      btn.classList.toggle("is-visible", show);
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateVisibility);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    updateVisibility();
  }

  initBurgerMenu();
  initBackToTop();
})();

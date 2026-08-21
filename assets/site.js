// assets/site.js
(function () {
  const venueClasses = {
    ACL: "conf-acl",
    CVPR: "conf-cvpr",
    AAAI: "conf-aaai",
    NAACL: "conf-naacl",
    IJCAI: "conf-ijcai",
    EACL: "conf-eacl",
    COLING: "conf-coling",
    WWW: "conf-www",
    AACL: "conf-aacl",
    EMNLP: "conf-emnlp",
    TMLR: "conf-tmlr",
    ARXIV: "conf-arxiv"
  };

  function refreshSectionHeight(section) {
    const head = section?.querySelector(".section-head");
    const content = section?.querySelector(".section-content");
    if (!head || !content || head.getAttribute("aria-expanded") !== "true") return;
    content.style.maxHeight = `${content.scrollHeight}px`;
  }

  function setSectionState(head, expanded) {
    const content = head.nextElementSibling;
    if (!content || !content.classList.contains("section-content")) return;
    head.setAttribute("aria-expanded", String(expanded));
    content.style.maxHeight = expanded ? `${content.scrollHeight}px` : "0px";
  }

  function initializeSections() {
    document.querySelectorAll(".section-head").forEach((head) => {
      setSectionState(head, true);
      head.addEventListener("click", () => {
        setSectionState(head, head.getAttribute("aria-expanded") !== "true");
      });
    });

    let resizeFrame;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        document.querySelectorAll(".section").forEach(refreshSectionHeight);
      });
    });
  }

  function preparePublications() {
    document.querySelectorAll(".pub-authors").forEach((authors) => {
      if (authors.querySelector(".me")) return;
      authors.innerHTML = authors.innerHTML.replaceAll(
        "Shanu Kumar",
        '<span class="me">Shanu Kumar</span>'
      );
    });

    document.querySelectorAll(".pub").forEach((publication) => {
      const venue = publication.querySelector(".pub-venue");
      const links = publication.querySelector(".pub-links");

      if (links) {
        links.querySelectorAll("a.pub-link").forEach((link) => {
          const href = (link.getAttribute("href") || "").trim();
          if (!href || href === "#" || href.toLowerCase() === "javascript:void(0)") {
            link.remove();
            return;
          }

          link.textContent = link.textContent.trim().replace(/^\[|\]$/g, "");
          const icon = document.createElement("i");
          icon.className = "fa-solid fa-arrow-up-right-from-square";
          icon.setAttribute("aria-hidden", "true");
          link.appendChild(icon);
        });

        if (!links.querySelector("a.pub-link")) links.remove();
      }

      if (!venue || venue.querySelector(".venue-left")) return;
      const left = document.createElement("div");
      left.className = "venue-left";
      [...venue.childNodes].forEach((node) => left.appendChild(node));
      venue.replaceChildren(left);
      const activeLinks = publication.querySelector(":scope > .pub-content > .pub-links");
      if (activeLinks) venue.appendChild(activeLinks);
    });

    document.querySelectorAll(".venue-badge").forEach((badge) => {
      const venueClass = venueClasses[(badge.textContent || "").trim().toUpperCase()];
      if (venueClass) badge.classList.add(venueClass);
    });
  }

  function initializeNavigation() {
    const links = [...document.querySelectorAll(".site-nav a")];

    links.forEach((link) => {
      link.addEventListener("click", () => {
        const section = document.querySelector(link.getAttribute("href"));
        const head = section?.querySelector(".section-head");
        if (head && head.getAttribute("aria-expanded") !== "true") setSectionState(head, true);
      });
    });

    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px", threshold: 0 });

    links.forEach((link) => {
      const section = document.querySelector(link.getAttribute("href"));
      if (section) observer.observe(section);
    });
  }

  function initializeLightbox() {
    const lightbox = document.getElementById("lightbox");
    const image = document.getElementById("lightbox-img");
    const closeButton = document.getElementById("lightbox-close");
    if (!lightbox || !image || !closeButton) return;

    let previousFocus = null;

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      image.removeAttribute("src");
      image.alt = "";
      previousFocus?.focus();
    }

    document.addEventListener("click", (event) => {
      const link = event.target.closest("a.pub-thumb-link");
      if (!link) return;

      event.preventDefault();
      previousFocus = link;
      image.src = link.getAttribute("href");
      image.alt = link.querySelector("img")?.alt || "Publication figure";
      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    });

    closeButton.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (event.key === "Escape") closeLightbox();
      if (event.key === "Tab") {
        event.preventDefault();
        closeButton.focus();
      }
    });
  }

  function initializeReadingProgress() {
    let frame;

    function updateProgress() {
      const root = document.documentElement;
      const scrollableHeight = root.scrollHeight - root.clientHeight;
      const progress = scrollableHeight > 0
        ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
        : 0;
      root.style.setProperty("--scroll-progress", `${progress}%`);
      frame = null;
    }

    function requestUpdate() {
      if (frame) return;
      frame = requestAnimationFrame(updateProgress);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    if ("ResizeObserver" in window) new ResizeObserver(requestUpdate).observe(document.body);
    updateProgress();
  }

  function initializeScrollReveals() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || !("IntersectionObserver" in window)) return;

    const groups = [
      [document.querySelectorAll(".section-head"), 0],
      [document.querySelectorAll(".research-item"), 90],
      [document.querySelectorAll(".update"), 45],
      [document.querySelectorAll(".pub-year"), 0],
      [document.querySelectorAll(".pub"), 90]
    ];
    const items = [];

    groups.forEach(([elements, stagger]) => {
      elements.forEach((element, index) => {
        element.classList.add("reveal-item");
        element.style.setProperty("--reveal-delay", `${(index % 2) * stagger}ms`);
        items.push(element);
      });
    });

    document.body.classList.add("motion-ready");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.06 });

    items.forEach((item) => observer.observe(item));
  }

  function initializeSurfaceHighlights() {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    document.querySelectorAll(".research-item, .pub").forEach((surface) => {
      let frame;

      surface.addEventListener("pointermove", (event) => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const bounds = surface.getBoundingClientRect();
          const x = ((event.clientX - bounds.left) / bounds.width) * 100;
          const y = ((event.clientY - bounds.top) / bounds.height) * 100;
          surface.style.setProperty("--pointer-x", `${x}%`);
          surface.style.setProperty("--pointer-y", `${y}%`);
        });
      });

      surface.addEventListener("pointerleave", () => {
        cancelAnimationFrame(frame);
        surface.style.removeProperty("--pointer-x");
        surface.style.removeProperty("--pointer-y");
      });
    });
  }

  preparePublications();
  initializeSections();
  initializeNavigation();
  initializeLightbox();
  initializeReadingProgress();
  initializeScrollReveals();
  initializeSurfaceHighlights();

  function refreshAllSections() {
    document.querySelectorAll(".section").forEach(refreshSectionHeight);
  }

  window.addEventListener("load", refreshAllSections);
  document.fonts?.ready.then(refreshAllSections);
})();

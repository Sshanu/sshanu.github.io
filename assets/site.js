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
    if (!section) return;
    const head = section.querySelector(".section-head");
    const content = section.querySelector(".section-content");
    if (!head || !content || head.getAttribute("aria-expanded") !== "true") return;
    content.style.maxHeight = `${content.scrollHeight}px`;
  }

  function refreshAllSectionHeights() {
    document.querySelectorAll(".section").forEach(refreshSectionHeight);
  }

  function setSectionState(head, expanded) {
    const content = head.nextElementSibling;
    if (!content || !content.classList.contains("section-content")) return;
    head.setAttribute("aria-expanded", String(expanded));
    content.style.maxHeight = expanded ? `${content.scrollHeight}px` : "0px";
  }

  function initializeSections() {
    document.querySelectorAll(".section-head").forEach((head) => {
      setSectionState(head, head.getAttribute("aria-expanded") !== "false");
      head.addEventListener("click", () => {
        setSectionState(head, head.getAttribute("aria-expanded") !== "true");
      });
    });

    let resizeFrame;
    window.addEventListener("resize", () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(refreshAllSectionHeights);
    });

    if (window.ResizeObserver) {
      const observer = new ResizeObserver((entries) => {
        entries.forEach((entry) => refreshSectionHeight(entry.target.closest(".section")));
      });
      document.querySelectorAll(".section-content-inner").forEach((inner) => observer.observe(inner));
    }
  }

  function highlightAuthorName() {
    document.querySelectorAll(".pub-authors").forEach((element) => {
      if (element.querySelector(".me")) return;
      element.innerHTML = element.innerHTML.replaceAll(
        "Shanu Kumar",
        '<span class="me">Shanu Kumar</span>'
      );
    });
  }

  function preparePublicationMetadata() {
    document.querySelectorAll(".pub").forEach((publication) => {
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

      const venue = publication.querySelector(".pub-venue");
      if (!venue || venue.querySelector(".venue-left")) return;

      const left = document.createElement("div");
      left.className = "venue-left";
      [...venue.childNodes].forEach((node) => {
        if (node.nodeType === 1 && node.classList.contains("pub-links")) return;
        left.appendChild(node);
      });

      venue.replaceChildren(left);
      const currentLinks = publication.querySelector(":scope > .pub-content > .pub-links");
      if (currentLinks) venue.appendChild(currentLinks);
    });

    document.querySelectorAll(".venue-badge").forEach((badge) => {
      const venueClass = venueClasses[(badge.textContent || "").trim().toUpperCase()];
      if (venueClass) badge.classList.add(venueClass);
    });
  }

  function initializePublicationFilters() {
    const section = document.getElementById("publications");
    const filter = document.getElementById("pub-filter");
    const count = document.getElementById("pub-count");
    const list = section?.querySelector(".section-content-inner");
    if (!section || !filter || !count || !list) return;

    const yearGroups = [];
    let activeGroup = null;

    [...list.children].forEach((element) => {
      if (element.classList.contains("pub-year")) {
        activeGroup = { heading: element, year: element.textContent.trim(), publications: [] };
        yearGroups.push(activeGroup);
      } else if (element.classList.contains("pub") && activeGroup) {
        element.dataset.year = activeGroup.year;
        activeGroup.publications.push(element);
      }
    });

    const allPublications = yearGroups.flatMap((group) => group.publications);
    const options = [
      { value: "all", label: "All" },
      ...yearGroups.map((group) => ({ value: group.year, label: group.year }))
    ];

    function applyFilter(value) {
      yearGroups.forEach((group) => {
        const visible = value === "all" || value === group.year;
        group.heading.classList.toggle("is-hidden", !visible);
        group.publications.forEach((publication) => publication.classList.toggle("is-hidden", !visible));
      });

      filter.querySelectorAll("button").forEach((button) => {
        const active = button.dataset.year === value;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      const visibleCount = value === "all"
        ? allPublications.length
        : yearGroups.find((group) => group.year === value)?.publications.length || 0;
      count.textContent = `${visibleCount} ${visibleCount === 1 ? "paper" : "papers"}`;
      requestAnimationFrame(() => refreshSectionHeight(section));
    }

    options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.year = option.value;
      button.textContent = option.label;
      button.setAttribute("aria-pressed", "false");
      button.addEventListener("click", () => applyFilter(option.value));
      filter.appendChild(button);
    });

    applyFilter("all");
  }

  function initializeNavigation() {
    const links = [...document.querySelectorAll(".site-nav a")];
    const sections = links
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    links.forEach((link) => {
      link.addEventListener("click", () => {
        const target = document.querySelector(link.getAttribute("href"));
        const head = target?.querySelector(".section-head");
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

    sections.forEach((section) => observer.observe(section));
  }

  function initializeLightbox() {
    const lightbox = document.getElementById("lightbox");
    const image = document.getElementById("lightbox-img");
    const closeButton = document.getElementById("lightbox-close");
    if (!lightbox || !image || !closeButton) return;

    let lastFocusedElement = null;

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      image.removeAttribute("src");
      image.alt = "";
      lastFocusedElement?.focus();
    }

    document.addEventListener("click", (event) => {
      const link = event.target.closest("a.pub-thumb-link");
      if (!link) return;

      event.preventDefault();
      const thumbnail = link.querySelector("img");
      lastFocusedElement = link;
      image.src = link.getAttribute("href");
      image.alt = thumbnail?.alt || "Publication figure";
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

  function initializeBackToTop() {
    const button = document.getElementById("back-to-top");
    if (!button) return;

    function updateVisibility() {
      button.classList.toggle("is-visible", window.scrollY > 620);
    }

    button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
  }

  highlightAuthorName();
  preparePublicationMetadata();
  initializeSections();
  initializePublicationFilters();
  initializeNavigation();
  initializeLightbox();
  initializeBackToTop();

  window.addEventListener("load", refreshAllSectionHeights);
  document.fonts?.ready.then(refreshAllSectionHeights);
})();

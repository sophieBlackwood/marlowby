// Mobile Nav
function getSidenavBackdrop() {
  let backdrop = document.getElementById("sidenavBackdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.id = "sidenavBackdrop";
    backdrop.className = "sidenav-backdrop";
    backdrop.addEventListener("click", closeNav);
    document.body.appendChild(backdrop);
  }
  return backdrop;
}

function openNav() {
  const sidenav = document.getElementById("mySidenav");
  const burger = document.querySelector(".hamburger-menu");
  if (!sidenav) return;

  sidenav.style.width = "290px";
  sidenav.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  getSidenavBackdrop().classList.add("open");

  if (burger) {
    burger.setAttribute("aria-expanded", "true");
  }
}

function closeNav() {
  const sidenav = document.getElementById("mySidenav");
  const burger = document.querySelector(".hamburger-menu");
  if (!sidenav) return;

  sidenav.style.width = "0";
  sidenav.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  const backdrop = document.getElementById("sidenavBackdrop");
  if (backdrop) backdrop.classList.remove("open");

  if (burger) {
    burger.setAttribute("aria-expanded", "false");
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const sidenav = document.getElementById("mySidenav");
  const burger = document.querySelector(".hamburger-menu");

  if (sidenav) {
    sidenav.querySelectorAll("a:not(.closebtn)").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    // Close drawer when clicking outside of it
    document.addEventListener("click", (e) => {
      if (
        sidenav.getAttribute("aria-hidden") === "false" &&
        !sidenav.contains(e.target) &&
        (!burger || !burger.contains(e.target))
      ) {
        closeNav();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && sidenav.getAttribute("aria-hidden") === "false") {
        closeNav();
        if (burger) burger.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && sidenav.getAttribute("aria-hidden") === "false") {
        closeNav();
      }
    });
  }

  // No stealing images :)
  const protectImage = (img) => {
    if (img.dataset.protected) return;
    img.addEventListener("contextmenu", (e) => e.preventDefault());
    img.addEventListener("dragstart", (e) => e.preventDefault());
    img.dataset.protected = "true";
  };

  document.querySelectorAll("img").forEach(protectImage);

  const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) {
          if (node.tagName === "IMG") {
            protectImage(node);
          } else {
            node.querySelectorAll("img").forEach(protectImage);
          }
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // --- 2. Scroll to Top Button ---
  const scrollToTopBtn = document.getElementById("scrollToTopBtn");

  if (scrollToTopBtn) {
    const handleScroll = () => {
      const scrollPosition =
        window.scrollY ||
        document.documentElement.scrollTop ||
        document.body.scrollTop ||
        0;

      scrollToTopBtn.style.display = scrollPosition > 150 ? "inline-flex" : "none";
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.body.addEventListener("scroll", handleScroll, { passive: true });

    scrollToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
      document.body.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }

  // Sort and search
  const grid = document.getElementById("productGrid");
  const sortSelect = document.getElementById("input-sort");
  const searchInput = document.getElementById("searchInput");
  const searchForm = document.getElementById("searchForm");
  const showingCount = document.getElementById("showingCount");
  const paginationContainer = document.getElementById("paginationContainer") || document.querySelector(".pagination");

  if (grid) {
    const originalItems = Array.from(grid.querySelectorAll(".product-card-item"));
    let currentItems = [...originalItems];
    let currentPage = 1;

    const getItemsPerPage = () => (window.innerWidth > 900 ? 9 : 8);

    const filterItems = () => {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : "";

      if (!query) {
        currentItems = [...originalItems];
      } else {
        currentItems = originalItems.filter((item) => {
          const name = (item.dataset.name || item.innerText).toLowerCase();
          return name.includes(query);
        });
      }

      if (sortSelect && sortSelect.value) {
        sortItems(sortSelect.value, false);
      } else {
        currentPage = 1;
        renderProducts();
      }
    };

    const sortItems = (criterion, resetPage = true) => {
      switch (criterion) {
        case "name-asc":
          currentItems.sort((a, b) =>
            (a.dataset.name || "").localeCompare(b.dataset.name || "")
          );
          break;
        case "name-desc":
          currentItems.sort((a, b) =>
            (b.dataset.name || "").localeCompare(a.dataset.name || "")
          );
          break;
        case "price-low":
          currentItems.sort((a, b) =>
            parseFloat(a.dataset.price || 0) - parseFloat(b.dataset.price || 0)
          );
          break;
        case "price-high":
          currentItems.sort((a, b) =>
            parseFloat(b.dataset.price || 0) - parseFloat(a.dataset.price || 0)
          );
          break;
        default:
          currentItems = [...originalItems];
          if (searchInput && searchInput.value.trim()) {
            filterItems();
            return;
          }
          break;
      }

      if (resetPage) currentPage = 1;
      renderProducts();
    };

    const renderPagination = (totalPages) => {
      if (!paginationContainer) return;
      paginationContainer.innerHTML = "";

      if (totalPages <= 1) return;

      for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("a");
        pageBtn.href = "#";
        pageBtn.className = `page-numbers text-decoration-none ${i === currentPage ? "current fw-bold" : "text-dark"}`;
        pageBtn.textContent = i;
        if (i === currentPage) {
          pageBtn.setAttribute("aria-current", "page");
        }

        pageBtn.addEventListener("click", (e) => {
          e.preventDefault();
          currentPage = i;
          renderProducts();

          const section = document.querySelector(".product-collection");
          if (section) {
            section.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
          }
        });

        paginationContainer.appendChild(pageBtn);
      }
    };

    const renderProducts = () => {
      const itemsPerPage = getItemsPerPage();
      const totalItems = currentItems.length;
      const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;

      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;

      const startIdx = (currentPage - 1) * itemsPerPage;
      const endIdx = Math.min(startIdx + itemsPerPage, totalItems);

      grid.innerHTML = "";
      const visibleItems = currentItems.slice(startIdx, endIdx);
      visibleItems.forEach((item) => grid.appendChild(item));

      if (showingCount) {
        const startDisplay = totalItems === 0 ? 0 : startIdx + 1;
        showingCount.textContent = `Showing ${startDisplay}–${endIdx} of ${totalItems} Marlowby Boxes`;
      }

      renderPagination(totalPages);
    };

    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => sortItems(e.target.value));
    }

    if (searchInput) {
      searchInput.addEventListener("input", filterItems);
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        filterItems();
      });
    }

    let lastItemsPerPage = getItemsPerPage();
    window.addEventListener("resize", () => {
      const newItemsPerPage = getItemsPerPage();
      if (newItemsPerPage !== lastItemsPerPage) {
        lastItemsPerPage = newItemsPerPage;
        renderProducts();
      }
    });

    renderProducts();
  }

  // Blog Carousel
  const blogTrack = document.querySelector(".blog-card-grid");
  const blogPrev = document.querySelector(".blog-carousel-btn.prev");
  const blogNext = document.querySelector(".blog-carousel-btn.next");
  const blogCards = Array.from(document.querySelectorAll(".blog-card"));

  if (blogTrack && blogCards.length > 0) {
    const total = blogCards.length;

    blogCards.forEach((card) => blogTrack.appendChild(card.cloneNode(true)));

    let index = 0;
    let isTransitioning = false;

    const getStepWidth = () => {
      const gap = parseFloat(getComputedStyle(blogTrack).gap) || 0;
      const cardWidth = blogCards[0].getBoundingClientRect().width;
      return cardWidth + gap;
    };

    const updateCarousel = (animate = true) => {
      const offset = index * getStepWidth();
      const shouldAnimate = animate && !prefersReducedMotion;

      blogTrack.style.transition = shouldAnimate ? "transform 0.4s ease-in-out" : "none";
      blogTrack.style.transform = `translateX(${-offset}px)`;

      if (!shouldAnimate) {
        isTransitioning = false;
      }
    };

    blogTrack.addEventListener("transitionend", () => {
      isTransitioning = false;
      if (index >= total) {
        index = 0;
        updateCarousel(false);
      }
    });

    const next = () => {
      if (isTransitioning) return;
      isTransitioning = true;
      index++;
      if (prefersReducedMotion && index >= total) {
        index = 0;
      }
      updateCarousel(true);
    };

    const prev = () => {
      if (isTransitioning) return;

      if (index === 0) {
        index = total;
        updateCarousel(false);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            isTransitioning = true;
            index--;
            updateCarousel(true);
          });
        });
      } else {
        isTransitioning = true;
        index--;
        updateCarousel(true);
      }
    };

    if (blogNext) blogNext.addEventListener("click", next);
    if (blogPrev) blogPrev.addEventListener("click", prev);

    updateCarousel(false);

    let resizeTimeout;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        requestAnimationFrame(() => updateCarousel(false));
      }, 100);
    });

    let startX = 0;

    blogTrack.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    blogTrack.addEventListener("touchend", (e) => {
      const endX = e.changedTouches[0].clientX;
      const diff = startX - endX;

      if (Math.abs(diff) > 40) {
        if (diff > 0) {
          next();
        } else {
          prev();
        }
      }
    }, { passive: true });
  }
});

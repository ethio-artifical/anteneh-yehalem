(() => {
  const html = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  const searchBtn = document.getElementById("searchBtn");
  const searchPanel = document.getElementById("searchPanel");
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  const searchHint = document.getElementById("searchHint");
  const toast = document.getElementById("toast");
  const year = document.getElementById("year");

  if (year) year.textContent = String(new Date().getFullYear());

  // Theme (default dark like HugoBlox demo)
  const stored = localStorage.getItem("hb-theme");
  if (stored === "light") html.classList.remove("dark");
  else html.classList.add("dark");

  themeToggle?.addEventListener("click", () => {
    const dark = html.classList.toggle("dark");
    localStorage.setItem("hb-theme", dark ? "dark" : "light");
  });

  // Mobile nav
  navToggle?.addEventListener("click", () => {
    const open = navLinks?.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(Boolean(open)));
  });

  navLinks?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // Active nav
  const sections = [...document.querySelectorAll("section[id]")];
  const links = [...document.querySelectorAll(".nav-links a[href^='#']")];
  const onScroll = () => {
    const y = window.scrollY + 90;
    let id = sections[0]?.id;
    for (const s of sections) if (s.offsetTop <= y) id = s.id;
    links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === `#${id}`));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Search
  const searchable = [
    ...document.querySelectorAll("h1, h2, h3, h4, .pub h4, .feature-card h3, .project-card h3, .news-list p"),
  ].map((el) => ({
    text: (el.textContent || "").trim(),
    href: el.closest("section")?.id ? `#${el.closest("section").id}` : "#top",
  }));

  const openSearch = () => {
    searchPanel.hidden = false;
    searchInput.value = "";
    searchResults.innerHTML = "";
    searchHint.textContent = "Type to search this page";
    setTimeout(() => searchInput.focus(), 30);
  };

  const closeSearch = () => {
    searchPanel.hidden = true;
  };

  searchBtn?.addEventListener("click", openSearch);
  searchPanel?.addEventListener("click", (e) => {
    if (e.target === searchPanel) closeSearch();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    }
  });

  searchInput?.addEventListener("input", () => {
    const q = searchInput.value.trim().toLowerCase();
    searchResults.innerHTML = "";
    if (!q) {
      searchHint.textContent = "Type to search this page";
      return;
    }
    const hits = searchable.filter((s) => s.text.toLowerCase().includes(q)).slice(0, 8);
    searchHint.textContent = hits.length ? `${hits.length} result(s)` : "No results found";
    hits.forEach((h) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = h.href;
      a.textContent = h.text.slice(0, 90);
      a.addEventListener("click", closeSearch);
      li.appendChild(a);
      searchResults.appendChild(li);
    });
  });

  // Abstracts
  document.querySelectorAll("[data-abs]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = document.getElementById(btn.getAttribute("data-abs"));
      if (!panel) return;
      panel.hidden = !panel.hidden;
    });
  });

  // Cite copy
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      toast.hidden = true;
    }, 1800);
  };

  document.querySelectorAll("[data-cite]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-cite") || "";
      try {
        await navigator.clipboard.writeText(text);
        showToast("Citation copied");
      } catch {
        showToast(text);
      }
    });
  });
})();

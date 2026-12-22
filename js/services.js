/* ============================================================
   services.js — Catalogue des services (Congo Clean)
   Bascule entre les catégories de prestations.
   ============================================================ */

(() => {
  const tabs = document.querySelectorAll(".category-tab");
  const panels = document.querySelectorAll(".category-panel");

  if (!tabs.length || !panels.length) return;

  const showCategory = (category) => {
    tabs.forEach((tab) => {
      const isActive = tab.dataset.category === category;
      tab.classList.toggle("active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
    });

    panels.forEach((panel) => {
      const isActive = panel.dataset.category === category;
      panel.classList.toggle("hidden", !isActive);
      panel.setAttribute("aria-hidden", String(!isActive));
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      showCategory(tab.dataset.category);
    });
  });

  // Initialiser la première catégorie
  showCategory(tabs[0].dataset.category);
})();

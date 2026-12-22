/* ============================================================
   gallery.js — Galerie avant/après (Congo Clean)
   Filtrage des réalisations par catégorie.
   ============================================================ */

(() => {
  const buttons = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".gallery-item");
  const emptyMessage = document.getElementById("gallery-empty");

  if (!buttons.length || !items.length) return;

  const filterItems = (category) => {
    let visibleCount = 0;

    buttons.forEach((btn) => {
      const isActive = btn.dataset.filter === category;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    items.forEach((item) => {
      const itemCategory = item.dataset.category;
      const isMatch = category === "all" || itemCategory === category;

      item.classList.toggle("hidden", !isMatch);
      if (isMatch) visibleCount++;
    });

    if (emptyMessage) {
      emptyMessage.style.display = visibleCount === 0 ? "block" : "none";
    }
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterItems(btn.dataset.filter);
    });
  });

  // Initialiser avec "all"
  filterItems("all");
})();

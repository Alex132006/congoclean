/* ============================================================
   admin.js — Tableau de bord administrateur (Congo Clean)
   Navigation entre les sections et chargement des données via API.
   Prêt pour connexion au backend Node.js/Express + MySQL.
   ============================================================ */

(() => {
  // ---------- Configuration API ----------
  const API_BASE = window.location.origin.includes("render.com")
    ? "https://congoclean-api.onrender.com/api"
    : "http://localhost:3000/api";

  const ENDPOINTS = {
    stats: `${API_BASE}/admin/stats`,
    bookings: `${API_BASE}/admin/bookings`,
    quotes: `${API_BASE}/admin/quotes`,
    clients: `${API_BASE}/admin/clients`,
    services: `${API_BASE}/admin/services`,
    promotions: `${API_BASE}/admin/promotions`,
    employees: `${API_BASE}/admin/employees`,
    planning: `${API_BASE}/admin/planning`,
    photos: `${API_BASE}/admin/photos`,
    payments: `${API_BASE}/admin/payments`,
    expenses: `${API_BASE}/admin/expenses`,
  };

  // ---------- Références DOM ----------
  const navLinks = document.querySelectorAll(".admin-nav-link");
  const sections = document.querySelectorAll(".admin-section");
  const logoutBtn = document.getElementById("admin-logout");

  // ---------- Navigation ----------
  const showSection = (targetId) => {
    sections.forEach((section) => {
      section.classList.toggle("active", section.id === targetId);
    });

    navLinks.forEach((link) => {
      const isActive = link.dataset.section === targetId;
      link.classList.toggle("active", isActive);
      link.setAttribute("aria-current", isActive ? "page" : null);
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  navLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showSection(link.dataset.section);
    });
  });

  if (logoutBtn) {
    logoutBtn.addEventListener("click", (event) => {
      event.preventDefault();
      if (confirm("Voulez-vous vraiment vous déconnecter ?")) {
        // TODO : appeler l'API de déconnexion puis rediriger
        // await fetch(`${API_BASE}/auth/logout`, { method: "POST" });
        window.location.href = "../index.html";
      }
    });
  }

  // ---------- Chargement des statistiques ----------
  const statElements = {
    statBookings: document.getElementById("stat-bookings"),
    statQuotes: document.getElementById("stat-quotes"),
    statClients: document.getElementById("stat-clients"),
    statRevenue: document.getElementById("stat-revenue"),
  };

  const loadStats = async () => {
    try {
      // TODO : décommenter lorsque le backend est déployé
      // const response = await fetch(ENDPOINTS.stats);
      // const data = await response.json();
      // Object.entries(statElements).forEach(([id, el]) => {
      //   if (el && data[id] !== undefined) el.textContent = data[id];
      // });

      // Simulation : laisser les tirets jusqu'à connexion backend
    } catch (error) {
      console.error("Erreur chargement stats :", error);
    }
  };

  // ---------- Générateurs de lignes de tableau ----------
  const createRow = (cells, emptyMessage) => {
    if (cells.length === 1 && cells[0].startsWith("Aucune")) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = document.querySelector(".admin-table thead tr").children.length;
      cell.textContent = emptyMessage || cells[0];
      cell.style.textAlign = "center";
      cell.style.color = "var(--muted)";
      cell.style.padding = "32px";
      row.appendChild(cell);
      return row;
    }

    const row = document.createElement("tr");
    cells.forEach((text) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    });
    return row;
  };

  const fillTable = (tbodyId, rows, emptyMessage) => {
    const tbody = document.getElementById(tbodyId);
    if (!tbody) return;
    tbody.innerHTML = "";
    if (!rows || rows.length === 0) {
      tbody.appendChild(createRow([emptyMessage || "Aucune donnée pour le moment."], emptyMessage));
      return;
    }
    rows.forEach((rowData) => {
      tbody.appendChild(createRow(rowData));
    });
  };

  // ---------- Chargement des données (stubs) ----------
  const loadAllData = async () => {
    try {
      // TODO : décommenter chaque appel lorsque le backend est déployé
      /*
      const [bookings, quotes, clients, services, promotions, employees, planning, photos, payments, expenses] =
        await Promise.all([
          fetch(ENDPOINTS.bookings).then((r) => r.json()),
          fetch(ENDPOINTS.quotes).then((r) => r.json()),
          fetch(ENDPOINTS.clients).then((r) => r.json()),
          fetch(ENDPOINTS.services).then((r) => r.json()),
          fetch(ENDPOINTS.promotions).then((r) => r.json()),
          fetch(ENDPOINTS.employees).then((r) => r.json()),
          fetch(ENDPOINTS.planning).then((r) => r.json()),
          fetch(ENDPOINTS.photos).then((r) => r.json()),
          fetch(ENDPOINTS.payments).then((r) => r.json()),
          fetch(ENDPOINTS.expenses).then((r) => r.json()),
        ]);

      fillTable("reservations-table-body", bookings.map(b => [b.client, b.service, b.date, b.time, b.district, b.status, "Voir"]), "Aucune réservation pour le moment.");
      fillTable("quotes-table-body", quotes.map(q => [q.client, q.service, q.surface, q.createdAt, q.status, "Voir"]), "Aucun devis pour le moment.");
      fillTable("clients-table-body", clients.map(c => [c.name, c.email, c.phone, c.district, c.lastVisit]), "Aucun client pour le moment.");
      fillTable("services-table-body", services.map(s => [s.name, s.category, s.price, s.status]), "Aucun service configuré.");
      fillTable("promotions-table-body", promotions.map(p => [p.title, p.discount, p.start, p.end, p.status]), "Aucune promotion pour le moment.");
      fillTable("employes-table-body", employees.map(e => [e.name, e.role, e.phone, e.team, e.status]), "Aucun employé pour le moment.");
      fillTable("planning-table-body", planning.map(p => [p.date, p.intervention, p.client, p.employee, p.status]), "Aucune intervention planifiée.");
      fillTable("photos-table-body", photos.map(ph => [ph.file, ph.category, ph.link, ph.uploadedAt, "Supprimer"]), "Aucune photo pour le moment.");
      fillTable("paiements-table-body", payments.map(p => [p.client, p.invoice, p.amount + " FCFA", p.date, p.status]), "Aucun paiement enregistré.");
      fillTable("depenses-table-body", expenses.map(e => [e.label, e.category, e.amount + " FCFA", e.date]), "Aucune dépense enregistrée.");
      */

      // En l’absence de backend, les tableaux affichent leurs messages vides par défaut.
    } catch (error) {
      console.error("Erreur chargement données admin :", error);
    }
  };

  // ---------- Export rapport ----------
  const exportBtn = document.getElementById("export-rapport");
  if (exportBtn) {
    exportBtn.addEventListener("click", async () => {
      // TODO : appeler l'API d'export CSV
      // const response = await fetch(`${API_BASE}/admin/reports/export`);
      // const blob = await response.blob();
      // const url = URL.createObjectURL(blob);
      // const a = document.createElement("a");
      // a.href = url;
      // a.download = `rapport-congoclean-${new Date().toISOString().slice(0,10)}.csv`;
      // a.click();
      alert("L’export de rapport sera disponible une fois le backend connecté.");
    });
  }

  // ---------- Initialisation ----------
  loadStats();
  loadAllData();
})();

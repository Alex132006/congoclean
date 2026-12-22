/* ============================================================
   booking.js — Formulaire de réservation (Congo Clean)
   Validation, calcul du prix estimatif, récapitulatif et envoi API.
   Prêt pour connexion au backend Node.js/Express + MySQL.
   ============================================================ */

(() => {
  // ---------- Configuration API ----------
  const API_BASE = window.location.origin.includes("render.com")
    ? "https://congoclean-api.onrender.com/api"
    : "http://localhost:3000/api";

  const ENDPOINTS = {
    bookings: `${API_BASE}/bookings`,
  };

  // ---------- Prix indicatifs par service ----------
  const SERVICE_PRICES = {
    "lavage-exterieur": "5 000 FCFA",
    "lavage-interieur": "8 000 FCFA",
    detailing: "25 000 FCFA",
    canapes: "15 000 FCFA",
    "sieges-auto": "12 000 FCFA",
    rideaux: "10 000 FCFA",
    vitrerie: "10 000 FCFA",
    desinfection: "15 000 FCFA",
  };

  // ---------- Références DOM ----------
  const form = document.getElementById("booking-form");
  const serviceSelect = document.getElementById("service");
  const priceInput = document.getElementById("estimated-price");

  const summaryService = document.getElementById("summary-service");
  const summaryPrice = document.getElementById("summary-price");
  const summaryDate = document.getElementById("summary-date");
  const summaryTime = document.getElementById("summary-time");
  const summaryDistrict = document.getElementById("summary-district");

  const dateInput = document.getElementById("date");
  const timeInput = document.getElementById("time");
  const districtSelect = document.getElementById("district");

  const submitBtn = document.getElementById("booking-submit");
  const confirmationSection = document.getElementById("confirmation");

  // ---------- Initialisation ----------
  const today = new Date().toISOString().split("T")[0];
  if (dateInput) dateInput.min = today;

  // ---------- Mise à jour du prix estimatif ----------
  const updatePrice = () => {
    const value = serviceSelect.value;
    const price = SERVICE_PRICES[value] || "—";
    priceInput.value = price;
  };

  if (serviceSelect) {
    serviceSelect.addEventListener("change", updatePrice);
    updatePrice();
  }

  // ---------- Mise à jour du récapitulatif ----------
  const updateSummary = () => {
    if (!summaryService) return;

    summaryService.textContent = serviceSelect.options[serviceSelect.selectedIndex]?.text || "—";
    summaryPrice.textContent = priceInput.value || "—";
    summaryDate.textContent = dateInput.value ? new Date(dateInput.value).toLocaleDateString("fr-FR") : "—";
    summaryTime.textContent = timeInput.value || "—";
    summaryDistrict.textContent =
      districtSelect.options[districtSelect.selectedIndex]?.text || "—";
  };

  [serviceSelect, priceInput, dateInput, timeInput, districtSelect].forEach((el) => {
    if (el) el.addEventListener("change", updateSummary);
  });

  // ---------- Validation ----------
  const showError = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };

  const clearErrors = () => {
    document.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
  };

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const validatePhone = (phone) => /^(\+242|0)?[0-9]{9}$/.test(phone.replace(/\s/g, ""));

  const validateForm = () => {
    clearErrors();
    let valid = true;

    const fields = [
      { id: "service", el: serviceSelect, msg: "Veuillez sélectionner une prestation." },
      { id: "full-name", el: document.getElementById("full-name"), msg: "Veuillez indiquer votre nom." },
      { id: "email", el: document.getElementById("email"), msg: "E-mail invalide." },
      { id: "phone", el: document.getElementById("phone"), msg: "Numéro de téléphone invalide." },
      { id: "address", el: document.getElementById("address"), msg: "Veuillez indiquer une adresse." },
      { id: "district", el: districtSelect, msg: "Veuillez sélectionner un quartier." },
      { id: "date", el: dateInput, msg: "Veuillez sélectionner une date." },
      { id: "time", el: timeInput, msg: "Veuillez sélectionner une heure." },
    ];

    fields.forEach(({ id, el, msg }) => {
      if (!el || !el.value.trim()) {
        showError(id, msg);
        valid = false;
      }
    });

    const emailEl = document.getElementById("email");
    if (emailEl && emailEl.value.trim() && !validateEmail(emailEl.value.trim())) {
      showError("email", "E-mail invalide.");
      valid = false;
    }

    const phoneEl = document.getElementById("phone");
    if (phoneEl && phoneEl.value.trim() && !validatePhone(phoneEl.value.trim())) {
      showError("phone", "Numéro de téléphone invalide.");
      valid = false;
    }

    return valid;
  };

  // ---------- Envoi API ----------
  const submitBooking = async (formData) => {
    try {
      const response = await fetch(ENDPOINTS.bookings, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Échec de l’enregistrement de la réservation.");
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  };

  // ---------- Soumission du formulaire ----------
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();

      if (!validateForm()) return;

      submitBtn.disabled = true;
      submitBtn.textContent = "Envoi en cours…";

      const formData = {
        service: serviceSelect.value,
        serviceLabel: serviceSelect.options[serviceSelect.selectedIndex].text,
        estimatedPrice: priceInput.value,
        fullName: document.getElementById("full-name").value.trim(),
        email: document.getElementById("email").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        district: districtSelect.value,
        districtLabel: districtSelect.options[districtSelect.selectedIndex].text,
        date: dateInput.value,
        time: timeInput.value,
        comments: document.getElementById("comments").value.trim(),
        createdAt: new Date().toISOString(),
      };

      try {
        // TODO : décommenter lorsque le backend est déployé
        // const result = await submitBooking(formData);
        // console.log("Réservation enregistrée :", result);

        // Simulation d’attente API (à retirer en production)
        await new Promise((resolve) => setTimeout(resolve, 800));

        form.style.display = "none";
        if (confirmationSection) {
          confirmationSection.style.display = "block";
          confirmationSection.scrollIntoView({ behavior: "smooth" });
        }
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Envoyer la demande de réservation";
        alert(error.message || "Une erreur est survenue. Veuillez réessayer.");
      }
    });
  }
})();

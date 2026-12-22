/* ============================================================
   contact.js — Formulaire de contact (Congo Clean)
   Validation et envoi API.
   Prêt pour connexion au backend Node.js/Express + MySQL.
   ============================================================ */

(() => {
  // ---------- Configuration API ----------
  const API_BASE = window.location.origin.includes("render.com")
    ? "https://congoclean-api.onrender.com/api"
    : "http://localhost:3000/api";

  const ENDPOINTS = {
    contact: `${API_BASE}/contact`,
  };

  // ---------- Références DOM ----------
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("cf-submit");
  const confirmationSection = document.getElementById("contact-confirmation");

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
      { id: "error-cf-name", el: document.getElementById("cf-name"), msg: "Veuillez indiquer votre nom." },
      { id: "error-cf-email", el: document.getElementById("cf-email"), msg: "E-mail invalide." },
      { id: "error-cf-phone", el: document.getElementById("cf-phone"), msg: "Numéro de téléphone invalide." },
      { id: "error-cf-message", el: document.getElementById("cf-message"), msg: "Veuillez rédiger un message." },
    ];

    fields.forEach(({ id, el, msg }) => {
      if (!el || !el.value.trim()) {
        showError(id, msg);
        valid = false;
      }
    });

    const emailEl = document.getElementById("cf-email");
    if (emailEl && emailEl.value.trim() && !validateEmail(emailEl.value.trim())) {
      showError("error-cf-email", "E-mail invalide.");
      valid = false;
    }

    const phoneEl = document.getElementById("cf-phone");
    if (phoneEl && phoneEl.value.trim() && !validatePhone(phoneEl.value.trim())) {
      showError("error-cf-phone", "Numéro de téléphone invalide.");
      valid = false;
    }

    return valid;
  };

  // ---------- Envoi API ----------
  const submitContact = async (formData) => {
    try {
      const response = await fetch(ENDPOINTS.contact, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "Échec de l’envoi du message.");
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
        name: document.getElementById("cf-name").value.trim(),
        email: document.getElementById("cf-email").value.trim(),
        phone: document.getElementById("cf-phone").value.trim(),
        subject: document.getElementById("cf-subject").value,
        message: document.getElementById("cf-message").value.trim(),
        createdAt: new Date().toISOString(),
      };

      try {
        // TODO : décommenter lorsque le backend est déployé
        // await submitContact(formData);
        // console.log("Message envoyé :", result);

        // Simulation d’attente API (à retirer en production)
        await new Promise((resolve) => setTimeout(resolve, 800));

        form.style.display = "none";
        if (confirmationSection) {
          confirmationSection.style.display = "block";
          confirmationSection.scrollIntoView({ behavior: "smooth" });
        }
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Envoyer le message";
        alert(error.message || "Une erreur est survenue. Veuillez réessayer.");
      }
    });
  }
})();

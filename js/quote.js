/* ============================================================
   quote.js — Demande de devis (Congo Clean)
   Validation, prévisualisation des photos et envoi API.
   Prêt pour connexion au backend Node.js/Express + MySQL.
   ============================================================ */

(() => {
  // ---------- Configuration API ----------
  const API_BASE = window.location.origin.includes("render.com")
    ? "https://congoclean-api.onrender.com/api"
    : "http://localhost:3000/api";

  const ENDPOINTS = {
    quotes: `${API_BASE}/quotes`,
  };

  // ---------- Références DOM ----------
  const form = document.getElementById("quote-form");
  const photoInput = document.getElementById("quote-photos");
  const photoList = document.getElementById("photo-list");
  const submitBtn = document.getElementById("quote-submit");
  const confirmationSection = document.getElementById("quote-confirmation");

  const MAX_FILES = 4;
  const MAX_SIZE_MB = 5;
  let selectedFiles = [];

  // ---------- Gestion des photos ----------
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " o";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " Ko";
    return (bytes / (1024 * 1024)).toFixed(2) + " Mo";
  };

  const renderPhotoList = () => {
    photoList.innerHTML = "";
    selectedFiles.forEach((file, index) => {
      const item = document.createElement("div");
      item.className = "photo-item";

      const img = document.createElement("img");
      img.src = URL.createObjectURL(file);
      img.alt = `Photo ${index + 1}`;
      item.appendChild(img);

      const remove = document.createElement("button");
      remove.className = "photo-remove";
      remove.setAttribute("aria-label", `Supprimer la photo ${index + 1}`);
      remove.textContent = "×";
      remove.addEventListener("click", () => {
        selectedFiles.splice(index, 1);
        renderPhotoList();
      });
      item.appendChild(remove);

      photoList.appendChild(item);
    });
  };

  if (photoInput) {
    photoInput.addEventListener("change", (event) => {
      const files = Array.from(event.target.files || []);

      // Validation du nombre de fichiers
      if (selectedFiles.length + files.length > MAX_FILES) {
        document.getElementById("error-quote-photos").textContent = `Maximum ${MAX_FILES} photos autorisées.`;
        return;
      }

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          document.getElementById("error-quote-photos").textContent = "Seules les images sont acceptées.";
          continue;
        }
        if (file.size > MAX_SIZE_MB * 1024 * 1024) {
          document.getElementById("error-quote-photos").textContent = `Chaque photo doit faire moins de ${MAX_SIZE_MB} Mo.`;
          continue;
        }
        selectedFiles.push(file);
      }

      renderPhotoList();
    });
  }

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
      { id: "quote-service", el: document.getElementById("quote-service"), msg: "Veuillez sélectionner une prestation." },
      { id: "quote-name", el: document.getElementById("quote-name"), msg: "Veuillez indiquer votre nom." },
      { id: "quote-email", el: document.getElementById("quote-email"), msg: "E-mail invalide." },
      { id: "quote-phone", el: document.getElementById("quote-phone"), msg: "Numéro de téléphone invalide." },
    ];

    fields.forEach(({ id, el, msg }) => {
      if (!el || !el.value.trim()) {
        showError(id, msg);
        valid = false;
      }
    });

    const emailEl = document.getElementById("quote-email");
    if (emailEl && emailEl.value.trim() && !validateEmail(emailEl.value.trim())) {
      showError("quote-email", "E-mail invalide.");
      valid = false;
    }

    const phoneEl = document.getElementById("quote-phone");
    if (phoneEl && phoneEl.value.trim() && !validatePhone(phoneEl.value.trim())) {
      showError("quote-phone", "Numéro de téléphone invalide.");
      valid = false;
    }

    return valid;
  };

  // ---------- Envoi API ----------
  const submitQuote = async (formData, files) => {
    const body = new FormData();
    body.append("service", formData.service);
    body.append("serviceLabel", formData.serviceLabel);
    body.append("surface", formData.surface);
    body.append("fullName", formData.fullName);
    body.append("email", formData.email);
    body.append("phone", formData.phone);
    body.append("address", formData.address);
    body.append("message", formData.message);
    body.append("createdAt", formData.createdAt);

    files.forEach((file) => {
      body.append("photos", file);
    });

    const response = await fetch(ENDPOINTS.quotes, {
      method: "POST",
      body,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Échec de l’enregistrement du devis.");
    }

    return await response.json();
  };

  // ---------- Soumission du formulaire ----------
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearErrors();

      if (!validateForm()) return;

      submitBtn.disabled = true;
      submitBtn.textContent = "Envoi en cours…";

      const serviceSelect = document.getElementById("quote-service");
      const formData = {
        service: serviceSelect.value,
        serviceLabel: serviceSelect.options[serviceSelect.selectedIndex].text,
        surface: document.getElementById("quote-surface").value.trim(),
        fullName: document.getElementById("quote-name").value.trim(),
        email: document.getElementById("quote-email").value.trim(),
        phone: document.getElementById("quote-phone").value.trim(),
        address: document.getElementById("quote-address").value.trim(),
        message: document.getElementById("quote-message").value.trim(),
        createdAt: new Date().toISOString(),
      };

      try {
        // TODO : décommenter lorsque le backend est déployé
        // await submitQuote(formData, selectedFiles);
        // console.log("Devis enregistré :", result);

        // Simulation d’attente API (à retirer en production)
        await new Promise((resolve) => setTimeout(resolve, 800));

        form.style.display = "none";
        if (confirmationSection) {
          confirmationSection.style.display = "block";
          confirmationSection.scrollIntoView({ behavior: "smooth" });
        }
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Envoyer la demande de devis";
        alert(error.message || "Une erreur est survenue. Veuillez réessayer.");
      }
    });
  }
})();

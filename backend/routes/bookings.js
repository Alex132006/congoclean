const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const { body, validationResult } = require("express-validator");

// POST /api/bookings — Créer une réservation
router.post(
  "/",
  [
    body("service").notEmpty().withMessage("Prestation requise"),
    body("fullName").notEmpty().withMessage("Nom requis"),
    body("email").isEmail().withMessage("E-mail invalide"),
    body("phone").notEmpty().withMessage("Téléphone requis"),
    body("address").notEmpty().withMessage("Adresse requise"),
    body("district").notEmpty().withMessage("Quartier requis"),
    body("date").notEmpty().withMessage("Date requise"),
    body("time").notEmpty().withMessage("Heure requise"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      service,
      serviceLabel,
      estimatedPrice,
      fullName,
      email,
      phone,
      address,
      district,
      districtLabel,
      date,
      time,
      comments,
      createdAt,
    } = req.body;

    try {
      // Créer ou récupérer le client
      let clientId = null;
      const [existing] = await pool.query("SELECT id FROM clients WHERE phone = ? OR email = ?", [phone, email]);
      if (existing.length > 0) {
        clientId = existing[0].id;
      } else {
        const [result] = await pool.query(
          "INSERT INTO clients (name, email, phone, address, district) VALUES (?, ?, ?, ?, ?)",
          [fullName, email, phone, address, district]
        );
        clientId = result.insertId;
      }

      // Insérer la réservation
      const [result] = await pool.query(
        `INSERT INTO reservations
          (client_id, service, service_label, estimated_price, full_name, email, phone, address, district, reservation_date, reservation_time, comments, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'en_attente')`,
        [clientId, service, serviceLabel, estimatedPrice, fullName, email, phone, address, district, date, time, comments]
      );

      res.status(201).json({
        message: "Réservation enregistrée avec succès.",
        bookingId: result.insertId,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur serveur lors de l'enregistrement de la réservation." });
    }
  }
);

// GET /api/bookings — Liste des réservations (admin)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, c.name AS client_name, c.email AS client_email
       FROM reservations r
       LEFT JOIN clients c ON r.client_id = c.id
       ORDER BY r.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// PUT /api/bookings/:id — Mettre à jour le statut
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query("UPDATE reservations SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ message: "Statut mis à jour." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const { body, validationResult } = require("express-validator");

// POST /api/contact — Envoyer un message de contact
router.post(
  "/",
  [
    body("name").notEmpty().withMessage("Nom requis"),
    body("email").isEmail().withMessage("E-mail invalide"),
    body("phone").notEmpty().withMessage("Téléphone requis"),
    body("message").notEmpty().withMessage("Message requis"),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, phone, subject, message, createdAt } = req.body;

    try {
      await pool.query(
        `INSERT INTO contact_messages (name, email, phone, subject, message)
         VALUES (?, ?, ?, ?, ?)`,
        [name, email, phone, subject || null, message]
      );

      res.status(201).json({ message: "Message envoyé avec succès." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur serveur lors de l'envoi du message." });
    }
  }
);

// GET /api/contact — Liste des messages (admin)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM contact_messages ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// PUT /api/contact/:id/read — Marquer comme lu
router.put("/:id/read", async (req, res) => {
  try {
    await pool.query("UPDATE contact_messages SET is_read = 1 WHERE id = ?", [req.params.id]);
    res.json({ message: "Message marqué comme lu." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

module.exports = router;

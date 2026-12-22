const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pool = require("../config/db");
const { body, validationResult } = require("express-validator");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Seules les images sont acceptées."), false);
    }
    cb(null, true);
  },
}).array("photos", 4);

// POST /api/quotes — Créer un devis avec photos
router.post("/", (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    const {
      service,
      serviceLabel,
      surface,
      fullName,
      email,
      phone,
      address,
      message,
      createdAt,
    } = req.body;

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const [result] = await pool.query(
        `INSERT INTO quotes
          (service, service_label, surface, full_name, email, phone, address, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'en_attente')`,
        [service, serviceLabel, surface || null, fullName, email, phone, address, message]
      );

      const quoteId = result.insertId;

      // Enregistrer les photos
      if (req.files && req.files.length > 0) {
        for (const file of req.files) {
          await pool.query(
            `INSERT INTO quote_photos (quote_id, file_name, file_path, file_size, mime_type)
             VALUES (?, ?, ?, ?, ?)`,
            [quoteId, file.originalname, file.path, file.size, file.mimetype]
          );
        }
      }

      res.status(201).json({
        message: "Devis enregistré avec succès.",
        quoteId,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Erreur serveur lors de l'enregistrement du devis." });
    }
  });
});

// GET /api/quotes — Liste des devis (admin)
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM quotes ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// PUT /api/quotes/:id — Mettre à jour le statut
router.put("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query("UPDATE quotes SET status = ? WHERE id = ?", [status, req.params.id]);
    res.json({ message: "Statut mis à jour." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// GET /api/services — Liste des services
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM services WHERE is_active = 1 ORDER BY category, name"
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/services/:category — Services par catégorie
router.get("/:category", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM services WHERE category = ? AND is_active = 1 ORDER BY name",
      [req.params.category]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

module.exports = router;

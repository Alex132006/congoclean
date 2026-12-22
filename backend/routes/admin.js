const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const { authenticateToken } = require("../middleware/auth");

// GET /api/admin/stats — Statistiques du tableau de bord
router.get("/stats", authenticateToken, async (req, res) => {
  try {
    const [[{ bookings }]] = await pool.query(
      "SELECT COUNT(*) AS bookings FROM reservations WHERE status = 'en_attente'"
    );
    const [[{ quotes }]] = await pool.query(
      "SELECT COUNT(*) AS quotes FROM quotes WHERE status = 'en_attente'"
    );
    const [[{ clients }]] = await pool.query("SELECT COUNT(*) AS clients FROM clients");
    const [[{ revenue }]] = await pool.query(
      "SELECT COALESCE(SUM(amount),0) AS revenue FROM payments WHERE status = 'paye' AND MONTH(payment_date) = MONTH(CURDATE())"
    );

    res.json({
      bookings: Number(bookings),
      quotes: Number(quotes),
      clients: Number(clients),
      revenue: Number(revenue),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/bookings
router.get("/bookings", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, c.name AS client_name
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

// GET /api/admin/quotes
router.get("/quotes", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM quotes ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/clients
router.get("/clients", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM clients ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/services
router.get("/services", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM services ORDER BY category, name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/promotions
router.get("/promotions", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM promotions ORDER BY start_date DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/employees
router.get("/employees", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM employees ORDER BY name");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/planning
router.get("/planning", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, r.service_label, r.full_name AS client_name, e.name AS employee_name
       FROM interventions i
       LEFT JOIN reservations r ON i.reservation_id = r.id
       LEFT JOIN employees e ON i.employee_id = e.id
       ORDER BY i.intervention_date, i.start_time`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/photos
router.get("/photos", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM gallery_photos ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/payments
router.get("/payments", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM payments ORDER BY payment_date DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

// GET /api/admin/expenses
router.get("/expenses", authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM expenses ORDER BY expense_date DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur." });
  }
});

module.exports = router;

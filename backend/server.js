require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const bookingsRoutes = require("./routes/bookings");
const quotesRoutes = require("./routes/quotes");
const contactRoutes = require("./routes/contact");
const servicesRoutes = require("./routes/services");
const adminRoutes = require("./routes/admin");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware de sécurité ----------
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Limite de taux générale
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: "Trop de requêtes, veuillez réessayer plus tard." },
});
app.use("/api/", limiter);

// ---------- Santé de l'API ----------
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "congoclean-api", time: new Date().toISOString() });
});

// ---------- Routes API ----------
app.use("/api/bookings", bookingsRoutes);
app.use("/api/quotes", quotesRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/admin", adminRoutes);

// ---------- Fichiers statiques (uploads) ----------
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ---------- Route 404 ----------
app.use((_req, res) => {
  res.status(404).json({ message: "Route non trouvée." });
});

// ---------- Gestionnaire d'erreurs global ----------
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Erreur interne du serveur." });
});

// ---------- Démarrage du serveur ----------
app.listen(PORT, () => {
  console.log(`🚀 Serveur Congo Clean API démarré sur le port ${PORT}`);
});

module.exports = app;

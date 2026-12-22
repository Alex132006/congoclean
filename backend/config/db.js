require("dotenv").config();

const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "congoclean",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool.getConnection()
  .then((conn) => {
    console.log("✅ Connecté à la base de données MySQL :", process.env.DB_NAME || "congoclean");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ Erreur de connexion MySQL :", err.message);
  });

module.exports = pool;

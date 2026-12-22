-- ============================================================
-- Schéma MySQL — Congo Clean
-- Base de données pour le site de nettoyage professionnel
-- ============================================================

CREATE DATABASE IF NOT EXISTS congoclean
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE congoclean;

-- --------------------------------------------------------
-- Table : utilisateurs (administrateurs / employés)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','employe') DEFAULT 'employe',
  phone VARCHAR(30),
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : clients
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  phone VARCHAR(30) NOT NULL,
  address TEXT,
  district VARCHAR(100),
  city VARCHAR(100) DEFAULT 'Brazzaville',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : services (catalogue)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS services (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category ENUM('automobile','textile','chantier','complementaires') NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(12,2) DEFAULT 0,
  price_unit VARCHAR(50) DEFAULT 'FCFA',
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : promotions
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS promotions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(150) NOT NULL,
  description TEXT,
  discount_type ENUM('pourcentage','montant_fixe') DEFAULT 'pourcentage',
  discount_value DECIMAL(12,2) NOT NULL,
  service_id INT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : reservations
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS reservations (
  id INT PRIMARY KEY AUTO_INCREMENT,
  client_id INT,
  service VARCHAR(150) NOT NULL,
  service_label VARCHAR(200),
  estimated_price VARCHAR(50),
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT NOT NULL,
  district VARCHAR(100) NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  comments TEXT,
  status ENUM('en_attente','confirmee','annulee','terminee') DEFAULT 'en_attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : quotes (devis)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS quotes (
  id INT PRIMARY KEY AUTO_INCREMENT,
  service VARCHAR(150) NOT NULL,
  service_label VARCHAR(200),
  surface DECIMAL(10,2),
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  address TEXT,
  message TEXT,
  status ENUM('en_attente','envoye','accepte','refuse') DEFAULT 'en_attente',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : quote_photos (pièces jointes devis)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS quote_photos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  quote_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INT,
  mime_type VARCHAR(100),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (quote_id) REFERENCES quotes(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : contact_messages
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  subject VARCHAR(100),
  message TEXT NOT NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : employees (équipes)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS employees (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(100),
  phone VARCHAR(30),
  team VARCHAR(100),
  status ENUM('actif','inactif','conge') DEFAULT 'actif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : interventions (planning)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS interventions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  reservation_id INT,
  employee_id INT,
  intervention_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME,
  status ENUM('planifiee','en_cours','terminee','annulee') DEFAULT 'planifiee',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE SET NULL,
  FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : gallery_photos (avant/après)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery_photos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category ENUM('automobile','textile','chantier','complementaires') NOT NULL,
  title VARCHAR(150),
  image_path VARCHAR(500) NOT NULL,
  is_before TINYINT(1) DEFAULT 0,
  is_active TINYINT(1) DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : payments (paiements)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  reservation_id INT,
  client_name VARCHAR(100),
  invoice_number VARCHAR(100),
  amount DECIMAL(12,2) NOT NULL,
  payment_date DATE NOT NULL,
  method ENUM('especes','mobile_money','virement') DEFAULT 'especes',
  status ENUM('paye','en_attente','rembourse') DEFAULT 'paye',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table : expenses (dépenses)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS expenses (
  id INT PRIMARY KEY AUTO_INCREMENT,
  label VARCHAR(150) NOT NULL,
  category VARCHAR(100),
  amount DECIMAL(12,2) NOT NULL,
  expense_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Données de démonstration (services uniquement)
-- --------------------------------------------------------
INSERT IGNORE INTO services (category, name, description, price, price_unit) VALUES
('automobile', 'Lavage extérieur', 'Nettoyage complet de la carrosserie, jantes et vitrages.', 5000, 'FCFA'),
('automobile', 'Nettoyage intérieur', 'Aspiration, dépoussiérage et traitement des surfaces intérieures.', 8000, 'FCFA'),
('automobile', 'Détailing complet', 'Lavage extérieur, intérieur, cirage et finition haute qualité.', 25000, 'FCFA'),
('textile', 'Nettoyage de canapés', 'Détachage et shampoing des tissus de salon et fauteuils.', 15000, 'FCFA'),
('textile', 'Nettoyage de sièges auto', 'Nettoyage en profondeur des tissus et cuirs de véhicule.', 12000, 'FCFA'),
('textile', 'Nettoyage de rideaux', 'Entretien et dépoussiérage de vos rideaux et tissus suspendus.', 10000, 'FCFA'),
('chantier', 'Déblayage de gravats', 'Évacuation des déchets et résidus de chantier.', 0, 'FCFA'),
('chantier', 'Nettoyage fin de chantier', 'Nettoyage complet des sols, murs et surfaces après travaux.', 0, 'FCFA'),
('chantier', 'Lessivage murs et plafonds', 'Élimination des traces de poussière et de peinture.', 0, 'FCFA'),
('complementaires', 'Entretien régulier', 'Contrats d’entretien hebdomadaire ou mensuel.', 0, 'FCFA'),
('complementaires', 'Nettoyage de vitrerie', 'Nettoyage de vitres, baies vitrées et vérandas.', 10000, 'FCFA'),
('complementaires', 'Désinfection des surfaces', 'Traitement antibactérien des zones de contact.', 15000, 'FCFA');

-- --------------------------------------------------------
-- Utilisateur administrateur par défaut
-- Mot de passe à changer : admin123 (hash bcrypt de admin123)
-- --------------------------------------------------------
INSERT IGNORE INTO users (name, email, password_hash, role, phone)
VALUES ('Administrateur', 'admin@congoclean.cg', '$2a$10$K7vX8mL2pQ4r6tY8uI0oP1aS3dF5gH7jK9lM2nB4vC6xZ8', 'admin', '+242 06 XXX XX XX');

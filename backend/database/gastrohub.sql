CREATE DATABASE IF NOT EXISTS gastrohub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gastrohub;
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS categories (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(240) NOT NULL DEFAULT ''
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS dishes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id INT UNSIGNED NOT NULL,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(300) NOT NULL,
  price DECIMAL(8,2) NOT NULL CHECK (price > 0),
  image VARCHAR(2048) NOT NULL,
  ingredients JSON NOT NULL,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  cuisine VARCHAR(60) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL DEFAULT 'Easy',
  rating DECIMAL(2,1) NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  CONSTRAINT fk_dishes_category FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  table_number SMALLINT UNSIGNED NOT NULL CHECK (table_number BETWEEN 1 AND 999),
  status ENUM('pending', 'preparing', 'delivered', 'cancelled') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  order_id INT UNSIGNED NOT NULL,
  dish_id INT UNSIGNED NOT NULL,
  dish_name VARCHAR(120) NOT NULL,
  quantity SMALLINT UNSIGNED NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  unit_price DECIMAL(8,2) NOT NULL CHECK (unit_price > 0),
  subtotal DECIMAL(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  PRIMARY KEY (order_id, dish_id),
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_items_dish FOREIGN KEY (dish_id) REFERENCES dishes(id)
) ENGINE=InnoDB;

-- Datos de demostración. La importación inicial no elimina registros.
START TRANSACTION;
INSERT INTO categories (id, name, description) VALUES
  (1, 'Entradas', 'Platos ligeros para empezar o compartir.'),
  (2, 'Principales', 'Recetas de la casa para el centro de la mesa.'),
  (3, 'Postres', 'Un final dulce para la sobremesa.'),
  (4, 'Bebidas', 'Opciones frescas para acompañar tu plato.')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO dishes (id, category_id, name, description, price, image, ingredients, available, cuisine, difficulty, rating) VALUES
  (1, 2, 'Bife a la brasa', 'Carne sellada a la brasa con papas doradas, tomates y ají de la casa.', 68.00, '/images/bife-a-la-brasa.jpg', JSON_ARRAY('Carne de res', 'Papas', 'Tomates', 'Ají rojo', 'Perejil'), TRUE, 'Boliviana', 'Medium', 4.8),
  (2, 1, 'Ensalada de quinua', 'Quinua y aguacate con vegetales frescos y un toque de limón.', 32.00, '/images/ensalada-quinua.webp', JSON_ARRAY('Quinua', 'Aguacate', 'Tomate', 'Limón'), TRUE, 'Andina', 'Easy', 4.7),
  (3, 1, 'Bruschetta de tomate', 'Pan tostado con tomate maduro, albahaca y aceite de oliva.', 26.00, '/images/bruschetta.webp', JSON_ARRAY('Pan', 'Tomate', 'Albahaca', 'Aceite de oliva'), TRUE, 'Italiana', 'Easy', 4.6),
  (4, 2, 'Pasta al pesto', 'Pasta con pesto de albahaca y tomates cherry.', 46.50, '/images/pasta-pesto.webp', JSON_ARRAY('Pasta', 'Albahaca', 'Parmesano', 'Tomate cherry'), TRUE, 'Italiana', 'Medium', 4.8),
  (5, 3, 'Tiramisú', 'Capas suaves de mascarpone, cacao y café.', 29.00, '/images/tiramisu.webp', JSON_ARRAY('Mascarpone', 'Café', 'Cacao', 'Bizcocho'), FALSE, 'Italiana', 'Medium', 4.7),
  (6, 4, 'Batido de piña y coco', 'Piña y coco batidos y servidos fríos.', 19.50, '/images/pina-coco.webp', JSON_ARRAY('Piña', 'Leche de coco', 'Hielo'), TRUE, 'Tropical', 'Easy', 4.5)
ON DUPLICATE KEY UPDATE id = id;

SET @nuevo_pedido_demo = NOT EXISTS (SELECT 1 FROM orders WHERE id = 1);
INSERT INTO orders (id, table_number, status)
SELECT 1, 4, 'preparing' WHERE @nuevo_pedido_demo;
INSERT INTO order_items (order_id, dish_id, dish_name, quantity, unit_price)
SELECT 1, id, name, 2, price FROM dishes WHERE id IN (1, 6) AND @nuevo_pedido_demo;
COMMIT;

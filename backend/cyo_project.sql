-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 31 Bulan Mei 2026 pada 06.00
-- Versi server: 10.4.32-MariaDB
-- Versi PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `cyo_project`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `categories`
--

INSERT INTO `categories` (`id`, `name`, `slug`, `created_at`, `updated_at`) VALUES
(1, 'Heavyweight', 'heavyweight-series', '2026-05-29 13:03:55', '2026-05-29 13:03:55'),
(3, 'Accessories', 'accessories', '2026-05-29 13:03:55', '2026-05-29 13:03:55'),
(6, 'T-Shirt', 't-shirt', '2026-05-31 01:05:04', '2026-05-31 01:05:04'),
(7, 'Shirts', 'shirts', '2026-05-31 01:05:04', '2026-05-31 01:05:04'),
(8, 'Hoodies', 'hoodies', '2026-05-31 01:05:04', '2026-05-31 01:05:04'),
(9, 'Pants', 'pants', '2026-05-31 01:05:04', '2026-05-31 01:05:04');

-- --------------------------------------------------------

--
-- Struktur dari tabel `orders`
--

CREATE TABLE `orders` (
  `order_id` varchar(255) NOT NULL,
  `user_email` varchar(255) NOT NULL,
  `customer_name` varchar(255) NOT NULL,
  `customer_phone` varchar(255) NOT NULL,
  `shipping_address` text NOT NULL,
  `shipping_city` varchar(255) NOT NULL,
  `total_amount` int(11) NOT NULL,
  `status` enum('pending','paid','shipping','delivered','completed') NOT NULL DEFAULT 'pending',
  `resi_number` varchar(255) DEFAULT NULL,
  `items` text NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `orders`
--

INSERT INTO `orders` (`order_id`, `user_email`, `customer_name`, `customer_phone`, `shipping_address`, `shipping_city`, `total_amount`, `status`, `resi_number`, `items`, `created_at`, `updated_at`) VALUES
('CYO-1780165555998', 'alex@cyo.com', 'Alex Kawilarang', '888899992222', 'Jalan Selat Hormuz 4', 'Kota Semarang', 573000, 'completed', '983127463827', '[{\"id\":69,\"price\":\"149000.00\",\"quantity\":1,\"name\":\"Short Beach Tree Palm - Size S\"},{\"id\":62,\"price\":\"399000.00\",\"quantity\":1,\"name\":\"Modular Cargo Pants - Size M\"},{\"id\":\"SHIPPING-COST\",\"price\":25000,\"quantity\":1,\"name\":\"Shipping Cost (JNE Regular)\"}]', '2026-05-30 18:25:56', '2026-05-30 18:28:39');

-- --------------------------------------------------------

--
-- Struktur dari tabel `products`
--

CREATE TABLE `products` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `category_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(12,2) NOT NULL,
  `status` enum('draft','published') DEFAULT 'draft',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `products`
--

INSERT INTO `products` (`id`, `category_id`, `name`, `slug`, `description`, `price`, `status`, `created_at`, `updated_at`) VALUES
('4644555d-1a41-40e9-8f37-1790411e68db', 9, 'Modular Cargo Pants', 'modular-cargo-pants', 'Relaxed-fit trousers with ergonomic knee pleats and discrete side cargo pockets. Adjustable bungee cords at hem for modular styling.', 399000.00, 'published', '2026-05-30 18:17:40', '2026-05-30 18:17:40'),
('56cd86d0-7710-4ad3-8c26-92ac0e5d79a0', 3, 'Minimalist Canvas Tote Bag', 'minimalist-canvas-tote-bag', 'Heavy-duty 16oz raw canvas tote bag with reinforced shoulder handles and an interior industrial zip pocket for secure storage.', 149000.00, 'published', '2026-05-30 18:18:36', '2026-05-30 18:18:36'),
('6c9646ff-d4f5-4dd9-82d3-99d75674ead5', 6, 'CYO Heavyweight Boxy Tee', 'cyo-heavyweight-boxy-tee', 'Oversized fit t-shirt crafted from 300gsm ultra-heavy cotton. Features dropped shoulders and tight ribbed collar. Perfect for everyday structural layering.', 249000.00, 'published', '2026-05-30 18:15:12', '2026-05-30 18:15:12'),
('7087bebd-8e38-4706-bd1a-c09efd4168db', 9, 'Short Beach Tree Palm', 'short-beach-tree-palm', 'Relaxed-fit beach shorts featuring a subtle, custom-engineered palm tree silhouette pattern. Crafted from ultra-lightweight, quick-drying premium nylon blend to deliver maximum comfort under coastal heat. \r\n\r\nDesigned with a comfortable elastic waistband, inner tonal drawstrings, and deep mesh-lined side pockets for functional utility. A perfect balance between subcultural resort aesthetics and modern daily comfort.', 149000.00, 'published', '2026-05-30 18:20:13', '2026-05-30 18:20:13'),
('9e22f44e-f5b6-4bfd-a9de-e6d3948f19a5', 7, 'Architectural Structure Shirt', 'architectural-structure-shirt', 'Relaxed-fit button-up shirt with clean utilitarian lines, dual discrete chest pockets, and premium matte horn buttons.', 349000.00, 'published', '2026-05-30 18:16:07', '2026-05-30 18:16:07'),
('ed616666-3f05-4648-b8fd-f574ec4a1ef8', 8, 'Subculture Oversized Hoodie', 'subculture-oversized-hoodie', 'Premium loopback cotton fleece hoodie. Double-layered hood without drawstrings for a clean, structural minimalist silhouette. Heavyweight and cozy.', 449000.00, 'published', '2026-05-30 18:16:57', '2026-05-30 18:16:57');

-- --------------------------------------------------------

--
-- Struktur dari tabel `product_images`
--

CREATE TABLE `product_images` (
  `id` int(11) NOT NULL,
  `product_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `is_primary` tinyint(1) DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `product_images`
--

INSERT INTO `product_images` (`id`, `product_id`, `image_url`, `is_primary`, `created_at`, `updated_at`) VALUES
(13, '6c9646ff-d4f5-4dd9-82d3-99d75674ead5', '/uploads/images-1780164912768-213657450.jpg', 1, '2026-05-30 18:15:12', '2026-05-30 18:15:12'),
(14, '9e22f44e-f5b6-4bfd-a9de-e6d3948f19a5', '/uploads/images-1780164967828-174891708.jpg', 1, '2026-05-30 18:16:07', '2026-05-30 18:16:07'),
(15, 'ed616666-3f05-4648-b8fd-f574ec4a1ef8', '/uploads/images-1780165017725-984030003.jpg', 1, '2026-05-30 18:16:57', '2026-05-30 18:16:57'),
(16, '4644555d-1a41-40e9-8f37-1790411e68db', '/uploads/images-1780165060786-43554870.jpg', 1, '2026-05-30 18:17:40', '2026-05-30 18:17:40'),
(17, '56cd86d0-7710-4ad3-8c26-92ac0e5d79a0', '/uploads/images-1780165116684-395219256.jpg', 1, '2026-05-30 18:18:36', '2026-05-30 18:18:36'),
(18, '7087bebd-8e38-4706-bd1a-c09efd4168db', '/uploads/images-1780165213990-180908812.jpg', 1, '2026-05-30 18:20:14', '2026-05-30 18:20:14');

-- --------------------------------------------------------

--
-- Struktur dari tabel `product_variants`
--

CREATE TABLE `product_variants` (
  `id` int(11) NOT NULL,
  `product_id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `size` varchar(255) NOT NULL,
  `stock` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `product_variants`
--

INSERT INTO `product_variants` (`id`, `product_id`, `size`, `stock`, `created_at`, `updated_at`) VALUES
(49, '6c9646ff-d4f5-4dd9-82d3-99d75674ead5', 'S', 10, '2026-05-30 18:15:12', '2026-05-30 18:15:12'),
(50, '6c9646ff-d4f5-4dd9-82d3-99d75674ead5', 'M', 10, '2026-05-30 18:15:12', '2026-05-30 18:15:12'),
(51, '6c9646ff-d4f5-4dd9-82d3-99d75674ead5', 'L', 10, '2026-05-30 18:15:12', '2026-05-30 18:15:12'),
(52, '6c9646ff-d4f5-4dd9-82d3-99d75674ead5', 'XL', 10, '2026-05-30 18:15:12', '2026-05-30 18:15:12'),
(53, '9e22f44e-f5b6-4bfd-a9de-e6d3948f19a5', 'S', 10, '2026-05-30 18:16:07', '2026-05-30 18:16:07'),
(54, '9e22f44e-f5b6-4bfd-a9de-e6d3948f19a5', 'M', 10, '2026-05-30 18:16:07', '2026-05-30 18:16:07'),
(55, '9e22f44e-f5b6-4bfd-a9de-e6d3948f19a5', 'L', 10, '2026-05-30 18:16:07', '2026-05-30 18:16:07'),
(56, '9e22f44e-f5b6-4bfd-a9de-e6d3948f19a5', 'XL', 10, '2026-05-30 18:16:07', '2026-05-30 18:16:07'),
(57, 'ed616666-3f05-4648-b8fd-f574ec4a1ef8', 'S', 10, '2026-05-30 18:16:57', '2026-05-30 18:16:57'),
(58, 'ed616666-3f05-4648-b8fd-f574ec4a1ef8', 'M', 10, '2026-05-30 18:16:57', '2026-05-30 18:16:57'),
(59, 'ed616666-3f05-4648-b8fd-f574ec4a1ef8', 'L', 10, '2026-05-30 18:16:57', '2026-05-30 18:16:57'),
(60, 'ed616666-3f05-4648-b8fd-f574ec4a1ef8', 'XL', 10, '2026-05-30 18:16:57', '2026-05-30 18:16:57'),
(61, '4644555d-1a41-40e9-8f37-1790411e68db', 'S', 10, '2026-05-30 18:17:40', '2026-05-30 18:17:40'),
(62, '4644555d-1a41-40e9-8f37-1790411e68db', 'M', 9, '2026-05-30 18:17:40', '2026-05-30 18:27:07'),
(63, '4644555d-1a41-40e9-8f37-1790411e68db', 'L', 10, '2026-05-30 18:17:40', '2026-05-30 18:17:40'),
(64, '4644555d-1a41-40e9-8f37-1790411e68db', 'XL', 10, '2026-05-30 18:17:40', '2026-05-30 18:17:40'),
(65, '56cd86d0-7710-4ad3-8c26-92ac0e5d79a0', 'S', 10, '2026-05-30 18:18:36', '2026-05-30 18:18:36'),
(66, '56cd86d0-7710-4ad3-8c26-92ac0e5d79a0', 'M', 10, '2026-05-30 18:18:36', '2026-05-30 18:18:36'),
(67, '56cd86d0-7710-4ad3-8c26-92ac0e5d79a0', 'L', 10, '2026-05-30 18:18:36', '2026-05-30 18:18:36'),
(68, '56cd86d0-7710-4ad3-8c26-92ac0e5d79a0', 'XL', 10, '2026-05-30 18:18:36', '2026-05-30 18:18:36'),
(69, '7087bebd-8e38-4706-bd1a-c09efd4168db', 'S', 9, '2026-05-30 18:20:14', '2026-05-30 18:27:07'),
(70, '7087bebd-8e38-4706-bd1a-c09efd4168db', 'M', 10, '2026-05-30 18:20:14', '2026-05-30 18:20:14'),
(71, '7087bebd-8e38-4706-bd1a-c09efd4168db', 'L', 10, '2026-05-30 18:20:14', '2026-05-30 18:20:14'),
(72, '7087bebd-8e38-4706-bd1a-c09efd4168db', 'XL', 10, '2026-05-30 18:20:14', '2026-05-30 18:20:14');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` char(36) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('customer','admin') DEFAULT 'customer',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
('0077fd6b-e47f-43b1-8695-0d0e3238c3b2', 'Alex Kawilarang', 'alex@cyo.com', '$2b$10$tYeTn77noyUeNN/r1tjY..qdZC8IqDEIJLUgQ5BKB8LWNx9ctRTJi', 'customer', '2026-05-30 18:09:07', '2026-05-30 18:09:07'),
('70b930d7-898b-4b27-9ff4-cf15b94e0d95', 'Admin CYO', 'admin@cyo.com', '$2b$10$7Nuxck5xTSsnV/Bdn4x9UeN87ZUR/pwD.rZ6sKWyciJwKVjjFb.ta', 'admin', '2026-05-30 17:59:26', '2026-05-30 17:59:26'),
('9ccc7345-57e3-407b-b345-e618d2425ce6', 'Jessica Rohmania', 'jessica@cyo.com', '$2b$10$ic9VQENpU0/bkWFq/oebzu2il3ga00RKj3CmE0HuofsSX4V44hzeq', 'customer', '2026-05-30 18:08:40', '2026-05-30 18:08:40'),
('f123c0c2-9719-49e3-a4ec-de459f88b27e', 'Benediktus William', 'william@cyo.com', '$2b$10$nLCbCy4o0RsZ8fnhge7/LuOYgcAo0shhmB6tBoSwFv99RRDb6NMgy', 'customer', '2026-05-30 18:09:47', '2026-05-30 18:09:47');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD UNIQUE KEY `name_2` (`name`),
  ADD UNIQUE KEY `slug_2` (`slug`),
  ADD UNIQUE KEY `name_3` (`name`),
  ADD UNIQUE KEY `slug_3` (`slug`),
  ADD UNIQUE KEY `name_4` (`name`),
  ADD UNIQUE KEY `slug_4` (`slug`),
  ADD UNIQUE KEY `name_5` (`name`),
  ADD UNIQUE KEY `slug_5` (`slug`),
  ADD UNIQUE KEY `name_6` (`name`),
  ADD UNIQUE KEY `slug_6` (`slug`),
  ADD UNIQUE KEY `name_7` (`name`),
  ADD UNIQUE KEY `slug_7` (`slug`),
  ADD UNIQUE KEY `name_8` (`name`),
  ADD UNIQUE KEY `slug_8` (`slug`),
  ADD UNIQUE KEY `name_9` (`name`),
  ADD UNIQUE KEY `slug_9` (`slug`),
  ADD UNIQUE KEY `name_10` (`name`),
  ADD UNIQUE KEY `slug_10` (`slug`),
  ADD UNIQUE KEY `name_11` (`name`),
  ADD UNIQUE KEY `slug_11` (`slug`),
  ADD UNIQUE KEY `name_12` (`name`),
  ADD UNIQUE KEY `slug_12` (`slug`),
  ADD UNIQUE KEY `name_13` (`name`),
  ADD UNIQUE KEY `slug_13` (`slug`),
  ADD UNIQUE KEY `name_14` (`name`),
  ADD UNIQUE KEY `slug_14` (`slug`),
  ADD UNIQUE KEY `name_15` (`name`),
  ADD UNIQUE KEY `slug_15` (`slug`),
  ADD UNIQUE KEY `name_16` (`name`),
  ADD UNIQUE KEY `slug_16` (`slug`),
  ADD UNIQUE KEY `name_17` (`name`),
  ADD UNIQUE KEY `slug_17` (`slug`),
  ADD UNIQUE KEY `name_18` (`name`),
  ADD UNIQUE KEY `slug_18` (`slug`),
  ADD UNIQUE KEY `name_19` (`name`),
  ADD UNIQUE KEY `slug_19` (`slug`),
  ADD UNIQUE KEY `name_20` (`name`),
  ADD UNIQUE KEY `slug_20` (`slug`),
  ADD UNIQUE KEY `name_21` (`name`),
  ADD UNIQUE KEY `slug_21` (`slug`),
  ADD UNIQUE KEY `name_22` (`name`),
  ADD UNIQUE KEY `slug_22` (`slug`),
  ADD UNIQUE KEY `name_23` (`name`),
  ADD UNIQUE KEY `slug_23` (`slug`),
  ADD UNIQUE KEY `name_24` (`name`),
  ADD UNIQUE KEY `slug_24` (`slug`),
  ADD UNIQUE KEY `name_25` (`name`),
  ADD UNIQUE KEY `slug_25` (`slug`),
  ADD UNIQUE KEY `name_26` (`name`),
  ADD UNIQUE KEY `slug_26` (`slug`),
  ADD UNIQUE KEY `name_27` (`name`),
  ADD UNIQUE KEY `slug_27` (`slug`),
  ADD UNIQUE KEY `name_28` (`name`),
  ADD UNIQUE KEY `slug_28` (`slug`),
  ADD UNIQUE KEY `name_29` (`name`),
  ADD UNIQUE KEY `slug_29` (`slug`),
  ADD UNIQUE KEY `name_30` (`name`),
  ADD UNIQUE KEY `slug_30` (`slug`),
  ADD UNIQUE KEY `name_31` (`name`),
  ADD UNIQUE KEY `slug_31` (`slug`),
  ADD UNIQUE KEY `name_32` (`name`);

--
-- Indeks untuk tabel `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`);

--
-- Indeks untuk tabel `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD UNIQUE KEY `products_slug` (`slug`),
  ADD UNIQUE KEY `slug_2` (`slug`),
  ADD UNIQUE KEY `slug_3` (`slug`),
  ADD UNIQUE KEY `slug_4` (`slug`),
  ADD UNIQUE KEY `slug_5` (`slug`),
  ADD UNIQUE KEY `slug_6` (`slug`),
  ADD UNIQUE KEY `slug_7` (`slug`),
  ADD UNIQUE KEY `slug_8` (`slug`),
  ADD UNIQUE KEY `slug_9` (`slug`),
  ADD UNIQUE KEY `slug_10` (`slug`),
  ADD UNIQUE KEY `slug_11` (`slug`),
  ADD UNIQUE KEY `slug_12` (`slug`),
  ADD UNIQUE KEY `slug_13` (`slug`),
  ADD UNIQUE KEY `slug_14` (`slug`),
  ADD UNIQUE KEY `slug_15` (`slug`),
  ADD UNIQUE KEY `slug_16` (`slug`),
  ADD UNIQUE KEY `slug_17` (`slug`),
  ADD UNIQUE KEY `slug_18` (`slug`),
  ADD UNIQUE KEY `slug_19` (`slug`),
  ADD UNIQUE KEY `slug_20` (`slug`),
  ADD UNIQUE KEY `slug_21` (`slug`),
  ADD UNIQUE KEY `slug_22` (`slug`),
  ADD UNIQUE KEY `slug_23` (`slug`),
  ADD UNIQUE KEY `slug_24` (`slug`),
  ADD UNIQUE KEY `slug_25` (`slug`),
  ADD UNIQUE KEY `slug_26` (`slug`),
  ADD UNIQUE KEY `slug_27` (`slug`),
  ADD UNIQUE KEY `slug_28` (`slug`),
  ADD UNIQUE KEY `slug_29` (`slug`),
  ADD UNIQUE KEY `slug_30` (`slug`),
  ADD UNIQUE KEY `slug_31` (`slug`),
  ADD KEY `category_id` (`category_id`);

--
-- Indeks untuk tabel `product_images`
--
ALTER TABLE `product_images`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indeks untuk tabel `product_variants`
--
ALTER TABLE `product_variants`
  ADD PRIMARY KEY (`id`),
  ADD KEY `product_id` (`product_id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `email_2` (`email`),
  ADD UNIQUE KEY `email_3` (`email`),
  ADD UNIQUE KEY `email_4` (`email`),
  ADD UNIQUE KEY `email_5` (`email`),
  ADD UNIQUE KEY `email_6` (`email`),
  ADD UNIQUE KEY `email_7` (`email`),
  ADD UNIQUE KEY `email_8` (`email`),
  ADD UNIQUE KEY `email_9` (`email`),
  ADD UNIQUE KEY `email_10` (`email`),
  ADD UNIQUE KEY `email_11` (`email`),
  ADD UNIQUE KEY `email_12` (`email`),
  ADD UNIQUE KEY `email_13` (`email`),
  ADD UNIQUE KEY `email_14` (`email`),
  ADD UNIQUE KEY `email_15` (`email`),
  ADD UNIQUE KEY `email_16` (`email`),
  ADD UNIQUE KEY `email_17` (`email`),
  ADD UNIQUE KEY `email_18` (`email`),
  ADD UNIQUE KEY `email_19` (`email`),
  ADD UNIQUE KEY `email_20` (`email`),
  ADD UNIQUE KEY `email_21` (`email`),
  ADD UNIQUE KEY `email_22` (`email`),
  ADD UNIQUE KEY `email_23` (`email`),
  ADD UNIQUE KEY `email_24` (`email`),
  ADD UNIQUE KEY `email_25` (`email`),
  ADD UNIQUE KEY `email_26` (`email`),
  ADD UNIQUE KEY `email_27` (`email`),
  ADD UNIQUE KEY `email_28` (`email`),
  ADD UNIQUE KEY `email_29` (`email`),
  ADD UNIQUE KEY `email_30` (`email`),
  ADD UNIQUE KEY `email_31` (`email`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT untuk tabel `product_images`
--
ALTER TABLE `product_images`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT untuk tabel `product_variants`
--
ALTER TABLE `product_variants`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=73;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `product_images`
--
ALTER TABLE `product_images`
  ADD CONSTRAINT `product_images_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Ketidakleluasaan untuk tabel `product_variants`
--
ALTER TABLE `product_variants`
  ADD CONSTRAINT `product_variants_ibfk_1` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- ============================================================
-- Datos de muestra para Cultura Gamer (version MySQL)
--
-- Se ejecuta automaticamente al iniciar la app (spring.sql.init.mode=always).
-- Las tablas las crea Hibernate a partir de las entidades JPA.
-- Se usa INSERT IGNORE para que sea seguro re-ejecutar sin duplicar datos.
--
-- Las URLs de imagen apuntan a images.elit.com.ar (sitio oficial donde se
-- inspiro el catalogo, TP universitario sin fines comerciales).
-- Si alguna URL falla, ver INSTRUCCIONES.md para reemplazarla.
-- ============================================================

-- ---------- CATEGORIAS ----------
INSERT IGNORE INTO categorias (id, nombre, descripcion) VALUES
 (1, 'Procesadores',     'CPUs Intel y AMD'),
 (2, 'Placas de Video',  'GPUs NVIDIA y AMD para gaming'),
 (3, 'Memorias RAM',     'Modulos DDR4 y DDR5'),
 (4, 'Almacenamiento',   'SSDs NVMe, SATA y discos rigidos'),
 (5, 'Motherboards',     'Placas madre para Intel y AMD'),
 (6, 'Fuentes',          'Fuentes de alimentacion 80 Plus'),
 (7, 'Gabinetes',        'Gabinetes gamer con vidrio templado'),
 (8, 'Perifericos',      'Teclados, mouses y auriculares gamer'),
 (9, 'Monitores',        'Monitores gaming de alta tasa de refresco');

-- ---------- PRODUCTOS ----------
-- Procesadores
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (1, 'AMD Ryzen 5 5600',     '6 nucleos / 12 hilos, 3.5GHz base, socket AM4. Ideal gaming 1080p.',                  280000.00, 15, 'https://images.elit.com.ar/p/15768/i/lYKRB_m.webp', 'AMD',   1),
 (2, 'AMD Ryzen 7 7700X',    '8 nucleos / 16 hilos, 4.5GHz base, socket AM5. Rendimiento high-end.',                650000.00, 10, 'https://images.elit.com.ar/p/16255/i/BuIYq_m.webp', 'AMD',   1),
 (3, 'Intel Core i5-13400F', '10 nucleos (6P + 4E), 2.5GHz base, socket LGA1700. Sin graficos integrados.',         420000.00, 12, 'https://images.elit.com.ar/p/16726/i/NmCfW_m.webp', 'Intel', 1),
 (4, 'AMD Ryzen 7 5700X',    '8 nucleos / 16 hilos, 3.4GHz base, socket AM4. Excelente relacion precio/rendimiento.', 380000.00, 8, 'https://images.elit.com.ar/p/15767/i/FUvu3_m.webp', 'AMD',   1);

-- Placas de Video
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (5, 'GIGABYTE RTX 4060 Windforce OC 8GB', 'Ray tracing y DLSS 3. Ideal 1080p y 1440p en juegos modernos.',              620000.00, 10, 'https://images.elit.com.ar/p/16890/i/9x741_m.webp', 'GIGABYTE', 2),
 (6, 'MSI RTX 4060 Gaming X 8GB',          'Version premium con triple ventilador y refrigeracion mejorada.',           720000.00,  6, 'https://images.elit.com.ar/p/17406/i/HBvHS_m.webp', 'MSI',      2),
 (7, 'AMD Radeon RX 7600 8GB',             'GPU AMD para 1080p competitivo, gran relacion precio/rendimiento.',         540000.00,  9, 'https://placehold.co/600x600/ed1c24/ffffff/png?text=RX+7600', 'AMD',    2),
 (8, 'GIGABYTE Radeon RX 6800 Gaming OC 16GB', '16GB GDDR6, ideal para 1440p y 4K en muchos titulos.',                 1050000.00,  5, 'https://images.elit.com.ar/p/15436/i/Jbd1v_m.webp', 'GIGABYTE', 2);

-- Memorias RAM
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (9,  'Crucial 16GB DDR4 3200MHz',       'Memoria UDIMM DDR4. Compatible con AMD AM4 e Intel LGA1200/1700.',          85000.00, 25, 'https://images.elit.com.ar/p/17435/i/SKyd5_m.webp', 'Crucial', 3),
 (10, 'Kingston Fury Beast 16GB DDR5 5600MHz', 'DDR5 de alto rendimiento. Ideal para Ryzen 7000 e Intel 13/14 gen.',  150000.00, 18, 'https://images.elit.com.ar/p/17338/i/d5iuL_m.webp', 'Kingston', 3),
 (11, 'G.Skill Trident Z5 RGB 32GB DDR5', 'Kit 2x16GB DDR5 6400MHz con iluminacion RGB.',                            285000.00, 12, 'https://placehold.co/600x600/333333/00ffff/png?text=Trident+Z5+RGB', 'G.Skill', 3);

-- Almacenamiento
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (12, 'Kingston NV2 1TB NVMe',         'SSD M.2 NVMe PCIe 4.0. Hasta 3500MB/s lectura.',                              78000.00, 30, 'https://images.elit.com.ar/p/16555/i/wBwNb_m.webp', 'Kingston', 4),
 (13, 'Kingston NV2 2TB NVMe',         'SSD M.2 NVMe PCIe 4.0 de gran capacidad. 3500MB/s lectura.',                 145000.00, 14, 'https://images.elit.com.ar/p/16556/i/PwzcZ_m.webp', 'Kingston', 4),
 (14, 'Seagate IronWolf 4TB SATA',     'Disco rigido 3.5" SATA 6Gb/s. Ideal almacenamiento masivo y NAS.',           175000.00, 20, 'https://images.elit.com.ar/p/8060/i/9lEtv_m.webp',  'Seagate',  4),
 (15, 'Kingston KC3000 4TB NVMe',      'SSD M.2 NVMe PCIe 4.0 de alta gama. 7000MB/s lectura.',                      420000.00,  6, 'https://images.elit.com.ar/p/16826/i/EC5EO_m.webp', 'Kingston', 4);

-- Motherboards
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (16, 'GIGABYTE B550 Aorus Elite V2',   'Motherboard ATX para AMD AM4. PCIe 4.0, DDR4.',                              205000.00, 10, 'https://images.elit.com.ar/p/10412/i/aAFPB_m.webp', 'GIGABYTE', 5),
 (17, 'MSI PRO A620M-E AM5 DDR5',       'Motherboard mATX para AMD AM5 (Ryzen 7000). DDR5.',                          240000.00,  8, 'https://images.elit.com.ar/p/16771/i/KiX7i_m.webp', 'MSI',      5),
 (18, 'GIGABYTE Z790 Aorus Pro X DDR5', 'Motherboard ATX para Intel LGA1700. DDR5, ideal para i7/i9.',                480000.00,  6, 'https://images.elit.com.ar/p/17347/i/3cW5o_m.webp', 'GIGABYTE', 5);

-- Fuentes
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (19, 'Thermaltake Smart 700W 80+ White',         'Fuente 700W certificada 80 Plus. Ideal PCs gamer gama media.',     85000.00, 22, 'https://images.elit.com.ar/p/8695/i/80sVM_m.webp',  'Thermaltake',   6),
 (20, 'Thermaltake Toughpower GF1 850W 80+ Gold', 'Fuente 850W modular 80 Plus Gold. Para builds high-end.',         195000.00, 10, 'https://images.elit.com.ar/p/16076/i/f6nkt_m.webp', 'Thermaltake',   6),
 (21, 'Cooler Master MWE Gold 750W',              'Fuente 750W certificada 80 Plus Gold, semi-modular.',             155000.00, 12, 'https://images.elit.com.ar/p/18696/i/cMqj3_m.webp', 'Cooler Master', 6);

-- Gabinetes
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (22, 'Cooler Master MasterBox Q500L', 'Gabinete mid tower con panel lateral acrilico. Diseno minimalista.',          95000.00, 15, 'https://images.elit.com.ar/p/9383/i/7uHiy_m.webp',  'Cooler Master', 7),
 (23, 'Cooler Master Elite 502 ARGB',  'Gabinete ATX con flujo de aire premium y ventiladores ARGB incluidos.',     145000.00,  9, 'https://images.elit.com.ar/p/19250/i/rOfqv_m.webp', 'Cooler Master', 7);

-- Perifericos
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (24, 'Logitech G502 HERO',          'Mouse gamer 25.600 DPI, 11 botones programables, peso ajustable.',              65000.00, 30, 'https://images.elit.com.ar/p/7831/i/OLZ9j_m.webp',  'Logitech', 8),
 (25, 'Logitech G Pro TKL KDA',      'Teclado mecanico gaming TKL con switches GX. Edicion League of Legends KDA.', 195000.00, 12, 'https://images.elit.com.ar/p/14733/i/uSzrq_m.webp', 'Logitech', 8),
 (26, 'HyperX Cloud III',            'Auriculares gamer con drivers de 53mm y microfono desmontable.',                90000.00, 18, 'https://images.elit.com.ar/p/17220/i/7LBGn_m.webp', 'HyperX',   8);

-- Monitores
INSERT IGNORE INTO productos (id, nombre, descripcion, precio, stock, imagen_url, marca, categoria_id) VALUES
 (27, 'Cooler Master 27" FHD 240Hz Curved', 'Monitor curvo FHD 240Hz, 1ms. Ideal esports.',                          320000.00, 10, 'https://images.elit.com.ar/p/16618/i/pnP5l_m.webp', 'Cooler Master', 9),
 (28, 'LG UltraGear 24" 144Hz',             'Monitor IPS Full HD 144Hz, 1ms, ideal para esports.',                   185000.00, 14, 'https://placehold.co/600x600/a50034/ffffff/png?text=LG+UltraGear', 'LG',     9),
 (29, 'AOC CQ32G2S 32" Curved',             'Monitor curvo QHD 165Hz de 32 pulgadas, gran inmersion.',               380000.00,  7, 'https://placehold.co/600x600/e60012/000000/png?text=AOC+CQ32G2S',  'AOC',    9);

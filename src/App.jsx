import React, { useState, useEffect, useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Plus,
  Minus,
  ShoppingBag,
  X,
  ArrowLeft,
  QrCode,
  Download,
  Trash2,
  Edit3,
  Check,
  Image as ImageIcon,
  UploadCloud,
  Flame,
  LayoutGrid,
  UtensilsCrossed,
  Soup,
  Coffee,
  CakeSlice,
} from "lucide-react";
import { supabase } from "./supabaseClient";

const LOCAL_SLUG = "mytoli";

const INITIAL_LOCAL = {
  slug: LOCAL_SLUG,
  nombre: "My Toli",
  direccion: "Av. Sazié 1978, Santiago",
  accent: "#F4A602",
};

const INITIAL_CATEGORIES = [
  { id: "destacados", es: "Destacados", en: "Popular", pt: "Destaques" },
  { id: "chilena", es: "Comida Chilena", en: "Chilean Food", pt: "Comida Chilena" },
  { id: "vegetarianos", es: "Vegetarianos", en: "Vegetarian", pt: "Vegetarianos" },
  { id: "empanadas", es: "Empanadas", en: "Empanadas", pt: "Empanadas" },
  { id: "ensaladas", es: "Ensaladas", en: "Salads", pt: "Saladas" },
  { id: "postres", es: "Postres", en: "Desserts", pt: "Sobremesas" },
  { id: "bebestibles", es: "Bebestibles", en: "Drinks", pt: "Bebidas" },
];

const SEED_ITEMS = [
  /* ===== COMIDA CHILENA MY TOLI ===== */
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pastel de Choclo",
    name_en: "Traditional Corn Pie",
    name_pt: "Torta de Milho Tradicional",
    desc_es: "Choclo, carne, pollo, huevos, cebolla, aceitunas, orégano, comino, albahaca, sal y aceite.",
    desc_en: "Sweet corn pie with beef, chicken, egg, onion, olives, oregano, cumin and basil.",
    desc_pt: "Torta de milho com carne, frango, ovo, cebola, azeitonas, orégano, cominho e manjericão.",
    price: 7990,
    available: true,
    featured: true,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pastel de Papa",
    name_en: "Chilean Shepherd's Pie",
    name_pt: "Escondidinho Chileno",
    desc_es: "Papa natural, carne, pollo, huevos, cebolla, aceitunas, orégano, comino, sal y aceite.",
    desc_en: "Mashed potato pie with beef, chicken, egg, onion, olives, oregano and cumin.",
    desc_pt: "Purê de batata gratinado com carne, frango, ovo, cebola, azeitonas, orégano e cominho.",
    price: 7200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Lasaña Boloñesa",
    name_en: "Bolognese Lasagna",
    name_pt: "Lasanha à Bolonhesa",
    desc_es: "Carne de vacuno, placas de lasaña, salsa de tomate, cebolla, ajo y orégano.",
    desc_en: "Beef, lasagna sheets, tomato sauce, onion, garlic and oregano.",
    desc_pt: "Carne bovina, massa de lasanha, molho de tomate, cebola, alho e orégano.",
    price: 7100,
    available: true,
    featured: true,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pasta a la Boloñesa",
    name_en: "Bolognese Pasta",
    name_pt: "Macarrão à Bolonhesa",
    desc_es: "Tallarines, carne, salsa de tomate, zanahoria, cebolla, pimentón, orégano, comino y ajo.",
    desc_en: "Spaghetti with beef, tomato sauce, carrot, onion, bell pepper, oregano and garlic.",
    desc_pt: "Espaguete com carne, molho de tomate, cenoura, cebola, pimentão, orégano e alho.",
    price: 6800,
    available: true,
    featured: true,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pollo Arvejado + Guarnición",
    name_en: "Chicken & Peas Stew + Side",
    name_pt: "Frango com Ervilhas + Acompanhamento",
    desc_es: "Tuto de pollo, arroz, papa, arvejas, salsa de tomate, ajo, cebolla, zanahoria y pimentón.",
    desc_en: "Chicken thigh, rice, potato, peas, tomato sauce, garlic, onion, carrot and bell pepper.",
    desc_pt: "Coxa de frango, arroz, batata, ervilhas, molho de tomate, alho, cebola e cenoura.",
    price: 7200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pollo al Jugo + Guarnición",
    name_en: "Braised Chicken + Side",
    name_pt: "Frango ao Molho + Acompanhamento",
    desc_es: "Pollo, arroz, papa natural, zanahoria, cebolla, pimentón, orégano y ajo.",
    desc_en: "Chicken, rice, potato, carrot, onion, bell pepper, oregano and garlic.",
    desc_pt: "Frango, arroz, batata, cenoura, cebola, pimentão, orégano e alho.",
    price: 7100,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Carne al Jugo + Guarnición",
    name_en: "Braised Beef + Side",
    name_pt: "Carne ao Molho + Acompanhamento",
    desc_es: "Carne de vacuno, arroz, papa natural, zanahoria, trilogía de pimentón, orégano, ajo y cebolla.",
    desc_en: "Slow-braised beef, rice, potato, carrot and tri-color bell peppers.",
    desc_pt: "Carne bovina ao molho, arroz, batata, cenoura e pimentões coloridos.",
    price: 7990,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Asado Alemán + Guarnición",
    name_en: "Chilean Meatloaf + Side",
    name_pt: "Rocambole de Carne + Acompanhamento",
    desc_es: "Carne, arroz, papa y aliños caseros.",
    desc_en: "Seasoned baked meatloaf served with rice and potato.",
    desc_pt: "Carne assada temperada servida com arroz e batata.",
    price: 7500,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Asado Alemán + Ensalada Surtida",
    name_en: "Chilean Meatloaf + Mixed Salad",
    name_pt: "Rocambole de Carne + Salada Mista",
    desc_es: "Carne molida especial al horno bien aliñada acompañada de ensalada surtida.",
    desc_en: "Oven-baked seasoned meatloaf served with mixed salad.",
    desc_pt: "Carne moída especial assada no forno com salada mista.",
    price: 6900,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pulpa de Cerdo al Jugo + Guarnición",
    name_en: "Braised Pork + Side",
    name_pt: "Carne de Porco ao Molho + Acompanhamento",
    desc_es: "Cerdo, arroz, papa natural, cebolla, zanahoria, pimentón, ajo y orégano.",
    desc_en: "Pork, rice, potato, onion, carrot, bell pepper, garlic and oregano.",
    desc_pt: "Carne de porco, arroz, batata, cebola, cenoura, pimentão, alho e orégano.",
    price: 6990,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pulpa de Cerdo Arvejada + Guarnición",
    name_en: "Pork & Peas Stew + Side",
    name_pt: "Carne de Porco com Ervilhas + Acompanhamento",
    desc_es: "Cerdo, arvejas, arroz, papa natural, cebolla, zanahoria, pimentón, ajo y orégano.",
    desc_en: "Pork, peas, rice, potato, onion, carrot, bell pepper, garlic and oregano.",
    desc_pt: "Carne de porco, ervilhas, arroz, batata, cebola, cenoura e pimentão.",
    price: 7200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pollo Asado + Guarnición",
    name_en: "Roasted Chicken + Side",
    name_pt: "Frango Assado + Acompanhamento",
    desc_es: "Pollo, arroz, papa natural, ajo y orégano.",
    desc_en: "Roasted chicken with rice, potato, garlic and oregano.",
    desc_pt: "Frango assado com arroz, batata, alho e orégano.",
    price: 7100,
    available: true,
    featured: true,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pollo Asado + Ensalada Surtida",
    name_en: "Roasted Chicken + Mixed Salad",
    name_pt: "Frango Assado + Salada Mista",
    desc_es: "Tuto de pollo, lechuga, zanahoria, palmitos, aceitunas, palta y tomate.",
    desc_en: "Chicken thigh with lettuce, carrot, hearts of palm, olives, avocado and tomato.",
    desc_pt: "Coxa de frango com alface, cenoura, palmito, azeitonas, abacate e tomate.",
    price: 6990,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "chilena",
    name_es: "Pollo Picado (pechuga) + Ensalada Surtida",
    name_en: "Diced Chicken Breast + Mixed Salad",
    name_pt: "Peito de Frango em Cubos + Salada Mista",
    desc_es: "Pechuga de pollo, lechuga, zanahoria, palmitos, aceitunas, palta, tomate y orégano.",
    desc_en: "Chicken breast with lettuce, carrot, hearts of palm, olives, avocado and tomato.",
    desc_pt: "Peito de frango com alface, cenoura, palmito, azeitonas, abacate e tomate.",
    price: 7100,
    available: true,
    featured: false,
    image: "",
  },

  /* ===== PLATOS VEGETARIANOS ===== */
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Lasaña Boloñesa Vegetariana",
    name_en: "Vegetarian Bolognese Lasagna",
    name_pt: "Lasanha Bolonhesa Vegetariana",
    desc_es: "Carne de soya, placas de lasaña, salsa de tomate, cebolla, ajo y orégano.",
    desc_en: "Soy meat, lasagna sheets, tomato sauce, onion, garlic and oregano.",
    desc_pt: "Proteína de soja, massa de lasanha, molho de tomate, cebola, alho e orégano.",
    price: 6500,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Lentejas (sin carne)",
    name_en: "Homemade Lentil Stew",
    name_pt: "Lentilhas Caseiras (sem carne)",
    desc_es: "Lentejas, arroz, sal, ajo, cebolla y orégano.",
    desc_en: "Lentils, rice, salt, garlic, onion and oregano.",
    desc_pt: "Lentilhas, arroz, sal, alho, cebola e orégano.",
    price: 6990,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Garbanzos (sin carne)",
    name_en: "Chickpea Stew (meatless)",
    name_pt: "Grão-de-Bico (sem carne)",
    desc_es: "Garbanzos, zapallo camote, cebolla, pimentón, zanahoria, aceite, sal y arroz.",
    desc_en: "Chickpeas, squash, onion, bell pepper, carrot and rice.",
    desc_pt: "Grão-de-bico, abóbora, cebola, pimentão, cenoura e arroz.",
    price: 6800,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Porotos Granados con Mazamorra",
    name_en: "Chilean Bean & Corn Stew",
    name_pt: "Feijão com Milho Tradicional",
    desc_es: "Porotos, choclo, cebolla, ajo, pimentón y orégano.",
    desc_en: "Cranberry beans, corn, onion, garlic, bell pepper and oregano.",
    desc_pt: "Feijão, milho, cebola, alho, pimentão e orégano.",
    price: 7500,
    available: true,
    featured: true,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Tortilla de Verduras + Guarnición",
    name_en: "Veggie Omelette + Side",
    name_pt: "Omelete de Legumes + Acompanhamento",
    desc_es: "Zanahoria, poroto verde, huevos, pimentón, ajo, arroz, papa natural y choclo.",
    desc_en: "Carrot, green beans, eggs, bell pepper, garlic, rice, potato and corn.",
    desc_pt: "Cenoura, vagem, ovos, pimentão, alho, arroz, batata e milho.",
    price: 6490,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Tortilla de Verduras + Ensalada Surtida",
    name_en: "Veggie Omelette + Mixed Salad",
    name_pt: "Omelete de Legumes + Salada Mista",
    desc_es: "Lechuga, poroto verde, zanahoria, palmitos, aceitunas, palta, tomate y huevos.",
    desc_en: "Lettuce, green beans, carrot, hearts of palm, olives, avocado, tomato and eggs.",
    desc_pt: "Alface, vagem, cenoura, palmito, azeitonas, abacate, tomate e ovos.",
    price: 6490,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Budín de Zapallo Italiano + Guarnición (sin carne)",
    name_en: "Zucchini Bake + Side (meatless)",
    name_pt: "Suflê de Abobrinha + Acompanhamento",
    desc_es: "Zapallo italiano, arroz, papa, cebolla, pimentón, ajo y queso.",
    desc_en: "Zucchini, rice, potato, onion, bell pepper, garlic and cheese.",
    desc_pt: "Abobrinha, arroz, batata, cebola, pimentão, alho e queijo.",
    price: 7200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Budín de Zapallo Italiano + Ensalada Surtida (sin carne)",
    name_en: "Zucchini Bake + Mixed Salad (meatless)",
    name_pt: "Suflê de Abobrinha + Salada Mista",
    desc_es: "Lechuga, zanahoria, palmitos, aceitunas, palta, tomate, zapallo italiano, huevos y leche.",
    desc_en: "Lettuce, carrot, hearts of palm, olives, avocado, tomato, zucchini and eggs.",
    desc_pt: "Alface, cenoura, palmito, azeitonas, abacate, tomate, abobrinha e ovos.",
    price: 6300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "vegetarianos",
    name_es: "Plato Vegetariano",
    name_en: "Vegetarian Plate",
    name_pt: "Prato Vegetariano",
    desc_es: "Lechuga, zanahoria, palmitos, aceitunas, palta, huevos duros y quesillo.",
    desc_en: "Lettuce, carrot, hearts of palm, olives, avocado, boiled eggs and fresh cheese.",
    desc_pt: "Alface, cenoura, palmito, azeitonas, abacate, ovos cozidos e queijo fresco.",
    price: 6500,
    available: true,
    featured: false,
    image: "",
  },

  /* ===== EMPANADAS DE HORNO ===== */
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Empanada de Pino (carne picada)",
    name_en: "Beef Pino Empanada",
    name_pt: "Empanada de Carne Picada",
    desc_es: "Empanada de horno rellena con pino tradicional de carne picada.",
    desc_en: "Baked empanada filled with traditional chopped beef pino.",
    desc_pt: "Empanada assada recheada com carne picada tradicional.",
    price: 4300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Empanada Pollo Queso",
    name_en: "Chicken & Cheese Empanada",
    name_pt: "Empanada de Frango e Queijo",
    desc_es: "Empanada de horno rellena de pollo y queso derretido.",
    desc_en: "Baked empanada stuffed with chicken and melted cheese.",
    desc_pt: "Empanada assada recheada com frango e queijo derretido.",
    price: 4300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Empanada Champiñón Queso y Choclo",
    name_en: "Mushroom, Cheese & Corn Empanada",
    name_pt: "Empanada de Cogumelo, Queijo e Milho",
    desc_es: "Empanada de horno rellena de champiñón, queso y choclo.",
    desc_en: "Baked empanada filled with mushrooms, cheese and sweet corn.",
    desc_pt: "Empanada assada recheada com cogumelos, queijo e milho.",
    price: 4300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Empanada Mechada Queso",
    name_en: "Shredded Beef & Cheese Empanada",
    name_pt: "Empanada de Carne Desfiada e Queijo",
    desc_es: "Empanada de horno con carne mechada y queso.",
    desc_en: "Baked empanada with shredded beef and melted cheese.",
    desc_pt: "Empanada assada com carne desfiada e queijo.",
    price: 4300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Empanada Napolitana",
    name_en: "Napolitana Empanada",
    name_pt: "Empanada Napolitana",
    desc_es: "Empanada de horno con relleno napolitano, masa dorada y toque de orégano.",
    desc_en: "Baked empanada with ham, cheese, tomato and oregano.",
    desc_pt: "Empanada assada com presunto, queijo, tomate e orégano.",
    price: 4300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Empanada Queso Masa Horneada",
    name_en: "Baked Cheese Empanada",
    name_pt: "Empanada de Queijo Assada",
    desc_es: "Empanada de horno rellena de queso.",
    desc_en: "Classic baked empanada filled with melted cheese.",
    desc_pt: "Empanada assada clássica recheada com queijo.",
    price: 4300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "empanadas",
    name_es: "Pan Amasado (por unidad)",
    name_en: "Homemade Bread Roll (each)",
    name_pt: "Pão Amassado Caseiro (unidade)",
    desc_es: "Pan amasado redondo, típico chileno, de corteza dorada y miga tierna.",
    desc_en: "Traditional Chilean round homemade bread roll.",
    desc_pt: "Pão redondo caseiro típico chileno, dourado e macio.",
    price: 500,
    available: true,
    featured: false,
    image: "",
  },

  /* ===== ENSALADAS INDIVIDUALES ===== */
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada Surtida Individual",
    name_en: "Mixed Individual Salad",
    name_pt: "Salada Mista Individual",
    desc_es: "Lechuga, zanahoria rallada y tomate. Porción individual.",
    desc_en: "Lettuce, grated carrot and tomato. Individual portion.",
    desc_pt: "Alface, cenoura ralada e tomate. Porção individual.",
    price: 2250,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Lechuga Individual",
    name_en: "Lettuce Salad",
    name_pt: "Salada de Alface",
    desc_es: "Lechuga en hojas, porción individual.",
    desc_en: "Fresh leaf lettuce, individual portion.",
    desc_pt: "Folhas de alface fresca, porção individual.",
    price: 1550,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada Tomate Individual",
    name_en: "Tomato Salad",
    name_pt: "Salada de Tomate",
    desc_es: "Tomate en rodajas, porción individual.",
    desc_en: "Sliced fresh tomato, individual portion.",
    desc_pt: "Tomate em rodelas, porção individual.",
    price: 1600,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada Apio Palta",
    name_en: "Celery & Avocado Salad",
    name_pt: "Salada de Salsão e Abacate",
    desc_es: "Apio fresco con trozos de palta. Porción individual.",
    desc_en: "Fresh celery with diced avocado.",
    desc_pt: "Salsão fresco com cubos de abacate.",
    price: 2200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Choclo Lechuga Palta Individual",
    name_en: "Corn, Lettuce & Avocado Salad",
    name_pt: "Salada de Milho, Alface e Abacate",
    desc_es: "Lechuga, choclo y palta. Porción individual.",
    desc_en: "Lettuce, sweet corn and avocado.",
    desc_pt: "Alface, milho e abacate.",
    price: 2300,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada Tomate Palta Individual",
    name_en: "Tomato & Avocado Salad",
    name_pt: "Salada de Tomate e Abacate",
    desc_es: "Tomate y palta. Porción individual.",
    desc_en: "Fresh tomato and avocado.",
    desc_pt: "Tomate fresco e abacate.",
    price: 2200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada Lechuga Palta Individual",
    name_en: "Lettuce & Avocado Salad",
    name_pt: "Salada de Alface e Abacate",
    desc_es: "Lechuga y palta. Porción individual.",
    desc_en: "Fresh lettuce and avocado.",
    desc_pt: "Alface fresca e abacate.",
    price: 2200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada Chilena Individual",
    name_en: "Chilean Salad",
    name_pt: "Salada Chilena",
    desc_es: "Tomate en gajos con cebolla pluma, porción individual.",
    desc_en: "Tomato wedges with thinly sliced onion.",
    desc_pt: "Tomate em gomos com cebola fatiada.",
    price: 2250,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Choclo Individual",
    name_en: "Sweet Corn Salad",
    name_pt: "Salada de Milho",
    desc_es: "Porción individual de granos de choclo lista para servir.",
    desc_en: "Sweet corn kernels, ready to serve.",
    desc_pt: "Porção individual de milho cozido.",
    price: 1600,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Pepino Individual",
    name_en: "Cucumber Salad",
    name_pt: "Salada de Pepino",
    desc_es: "Pepino fresco en rodajas, porción individual.",
    desc_en: "Fresh sliced cucumber, individual portion.",
    desc_pt: "Pepino fresco em rodelas, porção individual.",
    price: 1850,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Habas Individual",
    name_en: "Fava Bean Salad",
    name_pt: "Salada de Favas",
    desc_es: "Habas frescas. Porción individual.",
    desc_en: "Fresh fava beans. Individual portion.",
    desc_pt: "Favas frescas. Porção individual.",
    price: 1800,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Habas con Cebolla Pluma",
    name_en: "Fava Bean & Onion Salad",
    name_pt: "Salada de Favas com Cebola",
    desc_es: "Habas y cebolla pluma. Porción individual.",
    desc_en: "Fava beans with thinly sliced onion.",
    desc_pt: "Favas com cebola fatiada.",
    price: 1990,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Palta Individual",
    name_en: "Avocado Salad (100g)",
    name_pt: "Salada de Abacate (100g)",
    desc_es: "100gr de palta Hass.",
    desc_en: "100g fresh Hass avocado.",
    desc_pt: "100g de abacate Hass.",
    price: 2500,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "ensaladas",
    name_es: "Ensalada de Apio Individual",
    name_en: "Celery Salad (100g)",
    name_pt: "Salada de Salsão (100g)",
    desc_es: "100gr de apio picado.",
    desc_en: "100g chopped fresh celery.",
    desc_pt: "100g de salsão picado.",
    price: 1700,
    available: true,
    featured: false,
    image: "",
  },

  /* ===== POSTRES ===== */
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Jalea",
    name_en: "Red Jelly with Kiwi",
    name_pt: "Gelatina com Kiwi",
    desc_es: "Porción de jalea roja, decorada con kiwi.",
    desc_en: "Red jelly cup topped with fresh kiwi.",
    desc_pt: "Porção de gelatina vermelha decorada com kiwi.",
    price: 1200,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Pote de Piña Natural",
    name_en: "Fresh Pineapple Cup",
    name_pt: "Pote de Abacaxi Natural",
    desc_es: "Fruta natural picada.",
    desc_en: "Fresh cut pineapple cup.",
    desc_pt: "Pote com abacaxi natural picado.",
    price: 1990,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Pote Melón Tuna",
    name_en: "Fresh Honeydew Melon Cup",
    name_pt: "Pote de Melão",
    desc_es: "Pote con melón tuna picado en cubos.",
    desc_en: "Diced fresh honeydew melon cup.",
    desc_pt: "Pote com melão picado em cubos.",
    price: 1750,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Pote de Sandía",
    name_en: "Fresh Watermelon Cup",
    name_pt: "Pote de Melancia",
    desc_es: "Fruta natural.",
    desc_en: "Fresh cut watermelon cup.",
    desc_pt: "Melancia natural picada.",
    price: 1790,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Pie de Limón",
    name_en: "Lemon Pie",
    name_pt: "Torta de Limão",
    desc_es: "Leche, mantequilla y azúcar.",
    desc_en: "Classic homemade lemon pie slice.",
    desc_pt: "Fatia de torta de limão caseira.",
    price: 1900,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Trozo Torta de Yogurt",
    name_en: "Yogurt Cake Slice",
    name_pt: "Fatia de Torta de Iogurte",
    desc_es: "Leche y yogurt.",
    desc_en: "Light homemade yogurt cake slice.",
    desc_pt: "Fatia de torta leve de iogurte.",
    price: 1800,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Mote con Huesillos 500cc",
    name_en: "Mote con Huesillos (500cc)",
    name_pt: "Mote con Huesillos (500cc)",
    desc_es: "Postre típico chileno: mote de trigo con huesillos en jugo dulce. Vaso 500 cc.",
    desc_en: "Traditional Chilean wheat & dried peach drink-dessert (500cc).",
    desc_pt: "Sobremesa típica chilena de trigo e pêssego seco em calda doce (500cc).",
    price: 2800,
    available: true,
    featured: false,
    image: "",
  },
  {
    local_slug: LOCAL_SLUG,
    cat: "postres",
    name_es: "Mote con Huesillos 240cc",
    name_en: "Mote con Huesillos (240cc)",
    name_pt: "Mote con Huesillos (240cc)",
    desc_es: "Bebida-postre típico chileno: mote de trigo y duraznos deshidratados en su jugo. Vaso 240cc.",
    desc_en: "Traditional Chilean wheat & dried peach drink-dessert (240cc).",
    desc_pt: "Sobremesa típica chilena de trigo e pêssego seco em calda doce (240cc).",
    price: 1500,
    available: true,
    featured: false,
    image: "",
  },
];

const UI = {
  es: {
    subtitle: "COMIDA CASERA",
    search: "Buscar plato o ingrediente...",
    all: "Todos",
    popular: "Destacados",
    soldOut: "Agotado",
    available: "Disponible",
    table: "Mesa",
    noteTitle: "Mi Pedido",
    noteEmpty: "Agrega platos con + para mostrarlos al garzón.",
    totalEst: "Total estimado",
    clear: "Limpiar",
    showWaiter: "Muestra esta pantalla en caja o al garzón para pedir.",
    noResults: "No encontramos platos con esa búsqueda.",
    currencyNote: "",
  },
  en: {
    subtitle: "HOMEMADE FOOD",
    search: "Search dish or ingredient...",
    all: "All",
    popular: "Popular",
    soldOut: "Sold out",
    available: "Available",
    table: "Table",
    noteTitle: "My Order",
    noteEmpty: "Tap + on items to build your order note.",
    totalEst: "Estimated total",
    clear: "Clear",
    showWaiter: "Show this screen to your waiter to order.",
    noResults: "No dishes match your search.",
    currencyNote: "Prices in USD are approximate. Payment is charged in CLP.",
  },
  pt: {
    subtitle: "COMIDA CASEIRA",
    search: "Buscar prato ou ingrediente...",
    all: "Todos",
    popular: "Destaques",
    soldOut: "Esgotado",
    available: "Disponível",
    table: "Mesa",
    noteTitle: "Meu Pedido",
    noteEmpty: "Toque em + nos pratos para montar seu pedido.",
    totalEst: "Total estimado",
    clear: "Limpar",
    showWaiter: "Mostre esta tela ao garçom para fazer seu pedido.",
    noResults: "Nenhum prato encontrado.",
    currencyNote: "Valores em BRL são referenciais. A cobrança no local é em CLP.",
  },
};

const FLAGS = [
  { code: "es", label: "ES", img: "https://flagcdn.com/w80/cl.png" },
  { code: "en", label: "EN", img: "https://flagcdn.com/w80/us.png" },
  { code: "pt", label: "PT", img: "https://flagcdn.com/w80/br.png" },
];

const EXCHANGE_RATES = {
  es: { rate: 1, currency: "CLP", locale: "es-CL", decimals: 0 },
  en: { rate: 950, currency: "USD", locale: "en-US", decimals: 2 },
  pt: { rate: 170, currency: "BRL", locale: "pt-BR", decimals: 2 },
};

const formatCLP = (amount) =>
  new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatPrice = (amountCLP, lang = "es") => {
  const cfg = EXCHANGE_RATES[lang] || EXCHANGE_RATES.es;
  const converted = (amountCLP || 0) / cfg.rate;

  return new Intl.NumberFormat(cfg.locale, {
    style: "currency",
    currency: cfg.currency,
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  }).format(converted);
};

export default function App() {
  const [pathname, setPathname] = useState(
    typeof window !== "undefined" ? window.location.pathname : "/"
  );
  const [searchParams, setSearchParams] = useState(
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search)
      : new URLSearchParams()
  );

  const isAdminRoute =
    pathname.startsWith("/admin") || searchParams.get("modo") === "admin";
  const mesa = searchParams.get("mesa");

  const [localInfo, setLocalInfo] = useState(INITIAL_LOCAL);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    const [{ data: localData }, { data: platosData }] = await Promise.all([
      supabase.from("locales").select("*").eq("slug", LOCAL_SLUG).maybeSingle(),
      supabase
        .from("platos")
        .select("*")
        .eq("local_slug", LOCAL_SLUG)
        .order("id", { ascending: true }),
    ]);

    if (localData) setLocalInfo(localData);
    if (platosData) setItems(platosData);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    const channel = supabase
      .channel("mytoli-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "platos" },
        () => fetchData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "locales" },
        () => fetchData()
      )
      .subscribe();

    const onPop = () => {
      setPathname(window.location.pathname);
      setSearchParams(new URLSearchParams(window.location.search));
    };
    window.addEventListener("popstate", onPop);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] flex items-center justify-center text-sm font-bold text-[#F4A602]">
        Cargando My Toli...
      </div>
    );
  }

  if (isAdminRoute) {
    return (
      <AdminView
        localInfo={localInfo}
        setLocalInfo={setLocalInfo}
        items={items}
        refresh={fetchData}
      />
    );
  }

  return <ClientView localInfo={localInfo} items={items} mesa={mesa} />;
}

/* ==================== VISTA CLIENTE (MY TOLI - EDITORIAL PRO) ==================== */
function ClientView({ localInfo, items, mesa }) {
  const [lang, setLang] = useState("es");
  const [activeCat, setActiveCat] = useState("popular");
  const [activeTag, setActiveTag] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [mediaSlide, setMediaSlide] = useState(0);
  const [cart, setCart] = useState({});
  const [showNote, setShowNote] = useState(false);
  const [starredIds, setStarredIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("starred_items_mytoli") || "[]");
    } catch {
      return [];
    }
  });
  const [localStarCounts, setLocalStarCounts] = useState({});

  const t = UI[lang];
  const brand = localInfo.accent || "#F4A602";
  const dark = "#141414";
  const cream = "#F7F2E8";

  const getName = (item) =>
    (lang === "en" && item.name_en) ||
    (lang === "pt" && item.name_pt) ||
    item.name_es;

  const getDesc = (item) =>
    (lang === "en" && item.desc_en) ||
    (lang === "pt" && item.desc_pt) ||
    item.desc_es;

  const moodTags = [
    { id: "all", es: "Para ti", en: "For You", pt: "Para você" },
    { id: "chilena", es: "Chilena", en: "Chilean", pt: "Chilena" },
    { id: "vegetarianos", es: "Veggie", en: "Veggie", pt: "Veggie" },
    { id: "empanadas", es: "Horno", en: "Baked", pt: "Assadas" },
    { id: "ensaladas", es: "Livianos", en: "Light", pt: "Leves" },
  ];

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCat =
        activeCat === "all"
          ? true
          : activeCat === "popular"
          ? item.featured
          : item.cat === activeCat;
      const matchTag = activeTag === "all" ? true : item.cat === activeTag;
      const q = query.trim().toLowerCase();
      const matchQ =
        !q ||
        getName(item).toLowerCase().includes(q) ||
        getDesc(item).toLowerCase().includes(q);
      return matchCat && matchTag && matchQ;
    });
  }, [items, activeCat, activeTag, query, lang]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const item = items.find((i) => String(i.id) === String(id));
        return item ? { item, qty } : null;
      })
      .filter(Boolean);
  }, [cart, items]);

  const cartCount = cartEntries.reduce((sum, e) => sum + e.qty, 0);
  const cartTotal = cartEntries.reduce(
    (sum, e) => sum + e.item.price * e.qty,
    0
  );

  const updateQty = (id, delta) => {
    setCart((prev) => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta),
    }));
  };

  const handleStar = async (e, item) => {
    e.stopPropagation();
    if (starredIds.includes(item.id)) return;

    const currentVotes = localStarCounts[item.id] ?? item.stars ?? 0;
    const nextStars = currentVotes + 1;

    const updated = [...starredIds, item.id];
    setStarredIds(updated);
    setLocalStarCounts((prev) => ({ ...prev, [item.id]: nextStars }));
    localStorage.setItem("starred_items_mytoli", JSON.stringify(updated));

    await supabase.from("platos").update({ stars: nextStars }).eq("id", item.id);
  };

  const catIcons = {
    popular: Flame,
    all: LayoutGrid,
    chilena: UtensilsCrossed,
    vegetarianos: Soup,
    empanadas: Flame,
    ensaladas: LayoutGrid,
    postres: CakeSlice,
    bebestibles: Coffee,
  };

  const categories = [
    { id: "popular", label: t.popular },
    { id: "all", label: t.all },
    ...INITIAL_CATEGORIES.filter((c) => c.id !== "destacados").map((c) => ({
      id: c.id,
      label: c[lang] || c.es,
    })),
  ];

  const activeCategoryLabel =
    categories.find((c) => c.id === activeCat)?.label || t.all;

  return (
    <div
      className="min-h-screen font-sans"
      style={{ backgroundColor: cream, color: dark }}
    >
      <div
        className="mx-auto max-w-md min-h-screen pb-24 shadow-xl"
        style={{ backgroundColor: cream }}
      >
        {/* HEADER: BANDERAS A LA IZQUIERDA | SOLO LOGO AL CENTRO | BOLSA A LA DERECHA */}
        <header
          className="sticky top-0 z-20 px-4 py-3 flex items-center justify-between"
          style={{ backgroundColor: cream }}
        >
          <div className="flex items-center gap-1.5 w-24">
            {FLAGS.map((f) => (
              <button
                key={f.code}
                onClick={() => setLang(f.code)}
                className={`w-6 h-6 rounded-full overflow-hidden border-2 transition ${
                  lang === f.code
                    ? "border-[#F4A602] scale-110 shadow-sm"
                    : "border-black/15 opacity-55 hover:opacity-100"
                }`}
                title={f.label}
              >
                <img
                  src={f.img}
                  alt={f.label}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="flex justify-center flex-1">
            <img
              src="/logo-mytoli.png"
              alt="My Toli"
              className="h-11 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>

          <div className="flex justify-end w-24">
            <button
              onClick={() => setShowNote(true)}
              className="relative w-10 h-10 rounded-full flex items-center justify-center border border-black/10 bg-white shadow-sm"
              aria-label={t.noteTitle}
            >
              <ShoppingBag className="w-4 h-4" style={{ color: dark }} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black text-[#141414] flex items-center justify-center shadow-sm"
                  style={{ backgroundColor: brand }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* BARRA DE CATEGORÍAS CON ÍCONOS */}
        <nav
          className="sticky top-[68px] z-20 shadow-md"
          style={{ backgroundColor: dark }}
        >
          <div className="flex items-stretch justify-between overflow-x-auto px-2">
            {categories.map((pill) => {
              const active = activeCat === pill.id;
              const Icon = catIcons[pill.id] || UtensilsCrossed;
              return (
                <button
                  key={pill.id}
                  onClick={() => {
                    setActiveCat(pill.id);
                    setActiveTag("all");
                  }}
                  className={`relative flex flex-col items-center justify-center gap-1 px-3 py-3 min-w-[68px] shrink-0 transition ${
                    active ? "text-[#F4A602]" : "text-white/65 hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5 stroke-[1.75]" />
                  <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                    {pill.label}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="activeCatBar"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      className="absolute left-2 right-2 bottom-0 h-[3px] rounded-t-full"
                      style={{ backgroundColor: brand }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* TÍTULO DE SECCIÓN (ENTRE LA BARRA NEGRA Y LAS CÁPSULAS) */}
        <section className="px-4 pt-4 pb-1 flex items-baseline justify-between">
          <h1
            className="text-2xl font-serif font-bold tracking-tight"
            style={{ color: "#141414" }}
          >
            {activeCategoryLabel}
          </h1>
          {mesa && (
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#141414]/60">
              {t.table} {mesa}
            </span>
          )}
        </section>

        {/* CÁPSULAS SECUNDARIAS POR CONCEPTO (UNA SOLA FILA) */}
        <section className="pt-2 pb-3">
          <div className="flex items-center gap-2 overflow-x-auto px-4 pb-1">
            {moodTags.map((tag) => {
              const active = activeTag === tag.id;
              return (
                <button
                  key={tag.id}
                  onClick={() => {
                    setActiveTag(tag.id);
                    if (tag.id !== "all") setActiveCat("all");
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition ${
                    active
                      ? "bg-[#141414] text-[#F4A602]"
                      : "bg-black/5 text-[#141414]/75 hover:bg-black/10"
                  }`}
                >
                  {tag[lang] || tag.es}
                </button>
              );
            })}
          </div>
        </section>

        {/* BUSCADOR DISCRETO */}
        <section className="px-4 pb-3">
          <div className="flex items-center gap-2 bg-white/85 border border-black/10 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 opacity-45 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.search}
              className="w-full bg-transparent text-xs outline-none placeholder:text-gray-400"
            />
            {query && (
              <button onClick={() => setQuery("")} className="opacity-50">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </section>

        {/* BANNER PROMOCIONAL */}
        <section className="px-4 pb-4">
          <div className="rounded-2xl overflow-hidden border border-black/10 shadow-sm">
            <img
              src="/banner-mytoli.jpg"
              alt="Promoción My Toli"
              className="w-full h-32 object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        </section>

        {/* CARDS INICIO ESTILO "FOR YOU" */}
        <section className="px-4">
          {filteredItems.length === 0 ? (
            <p className="text-center text-sm opacity-60 py-12">{t.noResults}</p>
          ) : (
            <div className="grid grid-cols-2 gap-3.5">
              {filteredItems.map((item) => {
                const isStarred = starredIds.includes(item.id);
                const votes = localStarCounts[item.id] ?? item.stars ?? 0;
                const rating = Math.min(5.0, 4.3 + votes * 0.05);

                return (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => {
                      setSelectedItem(item);
                      setMediaSlide(0);
                    }}
                    className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-black/5 flex flex-col cursor-pointer ${
                      !item.available ? "opacity-55" : ""
                    }`}
                  >
                    <div className="relative h-32 w-full bg-[#ECE5D8] flex items-center justify-center overflow-hidden">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={getName(item)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-xs font-black tracking-widest text-black/30">
                          MYTOLI
                        </span>
                      )}
                      {!item.available && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/80 text-white text-[10px] font-bold">
                          {t.soldOut}
                        </span>
                      )}
                    </div>

                    <div className="p-3 flex flex-col flex-1 justify-between">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          {item.cat || "MYTOLI"}
                        </p>
                        <h3 className="text-[15px] font-extrabold leading-snug line-clamp-2 mt-0.5 text-[#141414]">
                          {getName(item)}
                        </h3>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm font-black tabular-nums text-[#141414]">
                          {formatPrice(item.price, lang)}
                        </span>

                        <button
                          type="button"
                          onClick={(e) => handleStar(e, item)}
                          className="rounded-full bg-[#F7F2E8] flex items-center justify-center gap-0.5 px-2 py-1"
                          title="Recomendar plato"
                        >
                          <span
                            className="text-sm leading-none"
                            style={{ color: isStarred ? brand : "#9CA3AF" }}
                          >
                            {isStarred ? "★" : "☆"}
                          </span>
                          <span className="text-[10px] font-bold text-[#141414]">
                            {rating.toFixed(1)}
                          </span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>

        {/* MODAL DETALLE (FULL WIDTH + MINI CARRUSEL FOTO / VIDEO CORTO) */}
        <AnimatePresence>
          {selectedItem &&
          (() => {
            const isStarred = starredIds.includes(selectedItem.id);
            const votes = localStarCounts[selectedItem.id] ?? selectedItem.stars ?? 0;
            const rating = Math.min(5.0, 4.3 + votes * 0.05);
            const hasVideo = Boolean(selectedItem.video);

            return (
              <motion.div
                key="selected-item-modal"
                initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                animate={{ opacity: 1, backdropFilter: "blur(6px)" }}
                exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4"
              >
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", stiffness: 300, damping: 32 }}
                  className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] overflow-hidden shadow-2xl"
                  style={{ backgroundColor: cream }}
                >
                  {/* MINI CARRUSEL FULL WIDTH */}
                  <div className="relative w-full h-72 bg-[#ECE5D8]">
                    <button
                      onClick={() => setSelectedItem(null)}
                      className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/90 shadow-md flex items-center justify-center"
                    >
                      <ArrowLeft className="w-4 h-4 text-[#141414]" />
                    </button>

                    <div
                      className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
                      style={{ scrollbarWidth: "none" }}
                      onScroll={(e) => {
                        const idx = Math.round(
                          e.currentTarget.scrollLeft / e.currentTarget.clientWidth
                        );
                        setMediaSlide(idx);
                      }}
                    >
                      {/* Slide 1: Foto Full */}
                      <div className="w-full h-full shrink-0 snap-center flex items-center justify-center">
                        {selectedItem.image ? (
                          <img
                            src={selectedItem.image}
                            alt={getName(selectedItem)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-black text-black/30 tracking-widest">
                            {localInfo.nombre}
                          </span>
                        )}
                      </div>

                      {/* Slide 2: Video corto */}
                      <div className="w-full h-full shrink-0 snap-center bg-black flex items-center justify-center">
                        <video
                          src={selectedItem.video || "/video-demo.mp4"}
                          poster={selectedItem.image || undefined}
                          autoPlay
                          loop
                          muted
                          playsInline
                          controls={hasVideo}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    {/* Puntitos indicadores */}
                    <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center gap-1.5 z-10">
                      {[0, 1].map((dot) => (
                        <span
                          key={dot}
                          className={`h-1.5 rounded-full transition-all ${
                            mediaSlide === dot
                              ? "w-5 bg-[#F4A602]"
                              : "w-1.5 bg-white/75"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Nombre sobre el marco negro + estrella */}
                  <div className="px-6 pt-4 pb-3 flex items-center justify-between gap-3">
                    <h2
                      className="text-2xl font-serif font-bold leading-tight"
                      style={{ color: dark }}
                    >
                      {getName(selectedItem)}
                    </h2>
                    <button
                      type="button"
                      onClick={(e) => handleStar(e, selectedItem)}
                      className="w-9 h-9 rounded-full bg-white border border-black/10 flex items-center justify-center shrink-0 shadow-sm"
                      title="Recomendar plato"
                    >
                      <span
                        className="text-lg leading-none"
                        style={{ color: isStarred ? brand : "#9CA3AF" }}
                      >
                        {isStarred ? "★" : "☆"}
                      </span>
                    </button>
                  </div>

                  {/* Bloque negro inferior con 300ml y botón Disponible */}
                  <div
                    className="px-6 pt-4 pb-6 text-white"
                    style={{ backgroundColor: dark }}
                  >
                    <div className="flex items-center justify-between pb-3 border-b border-white/15 text-xs font-semibold text-white/80">
                      <span>{selectedItem.portion || "300ml"}</span>
                      <span className="flex items-center gap-1 font-bold text-white">
                        <span style={{ color: brand }}>★</span>
                        {rating.toFixed(1)}
                      </span>
                    </div>

                    <p className="text-sm text-white/80 mt-3 leading-relaxed">
                      {getDesc(selectedItem)}
                    </p>

                    <div className="flex justify-end mt-3">
                      <span
                        className="text-3xl font-black tabular-nums"
                        style={{ color: brand }}
                      >
                        {formatPrice(selectedItem.price, lang)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 mt-4">
                      <div className="flex items-center gap-3 border border-white/30 rounded-full px-3 py-2">
                        <button onClick={() => updateQty(selectedItem.id, -1)}>
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-bold w-5 text-center tabular-nums">
                          {cart[selectedItem.id] || 0}
                        </span>
                        <button
                          disabled={!selectedItem.available}
                          onClick={() => updateQty(selectedItem.id, 1)}
                          className="disabled:opacity-40"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        disabled={!selectedItem.available}
                        onClick={() => {
                          updateQty(selectedItem.id, 1);
                          setSelectedItem(null);
                        }}
                        className="flex-1 py-3 rounded-full text-sm font-black uppercase tracking-wider text-[#141414] transition disabled:opacity-40"
                        style={{ backgroundColor: brand }}
                      >
                        {selectedItem.available ? t.available : t.soldOut}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        {/* MODAL MI PEDIDO */}
        <AnimatePresence>
          {showNote && (
          <motion.div
            key="order-note-modal"
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(6px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/60 flex items-end sm:items-center justify-center"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
              className="w-full max-w-md rounded-t-[28px] sm:rounded-[28px] p-6 max-h-[85vh] flex flex-col"
              style={{ backgroundColor: cream, color: dark }}
            >
              <div className="flex items-center justify-between pb-3 border-b border-black/10">
                <div>
                  <h2 className="text-lg font-black">{t.noteTitle}</h2>
                  {mesa && (
                    <p className="text-xs font-semibold opacity-60">
                      {t.table} {mesa}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setShowNote(false)}
                  className="w-9 h-9 rounded-full bg-white border border-black/10 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
                {cartEntries.length === 0 ? (
                  <p className="text-sm opacity-60 text-center py-8">{t.noteEmpty}</p>
                ) : (
                  cartEntries.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between bg-white rounded-xl p-3 border border-black/5"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-bold truncate">{getName(item)}</p>
                        <p className="text-xs text-gray-500 tabular-nums">
                          {formatPrice(item.price, lang)} × {qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => updateQty(item.id, -1)}
                          className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold w-4 text-center">{qty}</span>
                        <button
                          onClick={() => updateQty(item.id, 1)}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#141414]"
                          style={{ backgroundColor: brand }}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cartEntries.length > 0 && (
                <div className="pt-4 border-t border-black/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-semibold opacity-70">{t.totalEst}</span>
                    <span className="text-2xl font-black tabular-nums">
                      {formatPrice(cartTotal, lang)}
                    </span>
                  </div>
                  <p className="text-xs opacity-60 mb-3">{t.showWaiter}</p>
                  {lang !== "es" && (
                    <p className="text-[11px] font-medium text-amber-900 bg-amber-100 border border-amber-300 rounded-xl px-3 py-2 mb-3">
                      {t.currencyNote}
                    </p>
                  )}
                  <button
                    onClick={() => setCart({})}
                    className="w-full py-3 rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: dark }}
                  >
                    {t.clear}
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ==================== PANEL ADMIN (/admin) ==================== */
function AdminView({ localInfo, setLocalInfo, items, refresh }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCat, setFilterCat] = useState("all");
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const publicUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/`
      : "https://mytoli.linajestudio.cl/";

  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    publicUrl
  )}`;

  const filteredItems = items.filter((item) => {
    const matchCat = filterCat === "all" ? true : item.cat === filterCat;
    const q = searchTerm.trim().toLowerCase();
    const matchQ =
      !q ||
      (item.name_es || "").toLowerCase().includes(q) ||
      (item.cat || "").toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError("Correo o contraseña incorrectos.");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleDownloadQR = async (url, filename = "qr-mytoli.png") => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const saveLocalField = async (patch) => {
    setLocalInfo((prev) => ({ ...prev, ...patch }));
    await supabase.from("locales").update(patch).eq("slug", LOCAL_SLUG);
  };

  const toggleAvailable = async (item) => {
    await supabase
      .from("platos")
      .update({ available: !item.available })
      .eq("id", item.id);
    refresh();
  };

  const deleteItem = async (id) => {
    await supabase.from("platos").delete().eq("id", id);
    refresh();
  };

  const seedMenu = async () => {
    setSaving(true);
    await supabase.from("platos").insert(SEED_ITEMS);
    await refresh();
    setSaving(false);
  };

  const saveItem = async (e) => {
    e.preventDefault();
    if (!editing.name_es?.trim()) return;
    setSaving(true);
    const payload = {
      local_slug: LOCAL_SLUG,
      cat: editing.cat,
      name_es: editing.name_es,
      name_en: editing.name_en || "",
      name_pt: editing.name_pt || "",
      desc_es: editing.desc_es || "",
      desc_en: editing.desc_en || "",
      desc_pt: editing.desc_pt || "",
      price: Number(editing.price) || 0,
      available: editing.available ?? true,
      featured: editing.featured ?? false,
      image: editing.image || "",
      video: editing.video || "",
    };

    if (editing.id) {
      await supabase.from("platos").update(payload).eq("id", editing.id);
    } else {
      await supabase.from("platos").insert([payload]);
    }
    setEditing(null);
    setSaving(false);
    refresh();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEditing((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("El video es muy pesado. Intenta con uno de menos de 15 MB.");
      return;
    }

    setUploadingVideo(true);
    const ext = file.name.split(".").pop() || "mp4";
    const fileName = `${LOCAL_SLUG}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("videos")
      .upload(fileName, file, { contentType: file.type, upsert: true });

    if (error) {
      alert("Error al subir el video: " + error.message);
      setUploadingVideo(false);
      return;
    }

    const { data } = supabase.storage.from("videos").getPublicUrl(fileName);
    setEditing((prev) => ({ ...prev, video: data.publicUrl }));
    setUploadingVideo(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F8FA] text-gray-600 font-semibold">
        Verificando sesión...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#141414] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl space-y-4"
        >
          <div>
            <h1 className="text-xl font-black text-[#141414]">Admin · My Toli</h1>
            <p className="text-xs text-gray-500 mt-1">
              Ingresa con tu correo y contraseña para editar tu carta.
            </p>
          </div>
          {authError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {authError}
            </p>
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@tulocal.cl"
            className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-black"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:border-black"
          />
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#F4A602] text-[#141414] font-black text-sm hover:opacity-90 transition"
          >
            Ingresar al panel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827] font-sans pb-16">
      <header className="sticky top-0 z-20 bg-[#141414] text-white px-4 py-3 flex items-center justify-between gap-2">
        <h1 className="text-base font-extrabold truncate">
          Admin ·{" "}
          <span className="text-[#F4A602]">{localInfo?.nombre || "My Toli"}</span>
        </h1>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-full bg-white/10 text-white text-xs font-bold"
          >
            Salir
          </button>
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-full bg-[#F4A602] text-[#141414] text-xs font-black"
          >
            Ver carta
          </a>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-5 py-6 space-y-6">
        <div className="grid md:grid-cols-3 gap-5">
          <div className="md:col-span-2 bg-white rounded-2xl p-5 border border-gray-200 space-y-3">
            <h2 className="font-extrabold text-sm text-[#141414] mb-4">
              Datos del local
            </h2>
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Nombre</span>
                <input
                  value={localInfo.nombre}
                  onChange={(e) => saveLocalField({ nombre: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Color principal</span>
                <div className="mt-1 flex items-center gap-2">
                  <input
                    type="color"
                    value={localInfo.accent}
                    onChange={(e) => saveLocalField({ accent: e.target.value })}
                    className="w-10 h-9 rounded-lg border-0 bg-transparent cursor-pointer"
                  />
                  <input
                    value={localInfo.accent}
                    onChange={(e) => saveLocalField({ accent: e.target.value })}
                    className="flex-1 rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                  />
                </div>
              </label>
            </div>
            <label className="block">
              <span className="text-xs text-gray-500">Dirección</span>
              <input
                value={localInfo.direccion || ""}
                onChange={(e) => saveLocalField({ direccion: e.target.value })}
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
            </label>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-200 flex flex-col items-center text-center">
            <div className="flex items-center gap-1.5 font-bold text-sm mb-2">
              <QrCode className="w-4 h-4" />
              QR Eterno
            </div>
            <img
              src={qrImgUrl}
              alt="QR del menú"
              className="w-32 h-32 rounded-xl border border-gray-100 p-1"
            />
            <button
              type="button"
              onClick={() => handleDownloadQR(qrImgUrl, "qr-mytoli.png")}
              className="mt-3 px-4 py-2 rounded-full text-xs font-black text-[#141414] flex items-center gap-1.5 bg-[#F4A602]"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar QR (PNG)
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-200">
          {/* Cabecera: Platos en negro + Botones de categoría + Nuevo plato */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-extrabold text-sm text-[#141414] mr-1">
                Platos ({filteredItems.length})
              </h2>
              <button
                type="button"
                onClick={() => setFilterCat("all")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                  filterCat === "all"
                    ? "bg-[#141414] text-[#F4A602]"
                    : "bg-[#F2F3F5] text-[#141414] hover:bg-gray-200"
                }`}
              >
                Todos
              </button>
              {INITIAL_CATEGORIES.filter((c) => c.id !== "destacados").map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setFilterCat(c.id)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition ${
                    filterCat === c.id
                      ? "bg-[#141414] text-[#F4A602]"
                      : "bg-[#F2F3F5] text-[#141414] hover:bg-gray-200"
                  }`}
                >
                  {c.es}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {items.length === 0 && (
                <button
                  disabled={saving}
                  onClick={seedMenu}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-[#F2F3F5] text-[#111827] flex items-center gap-1.5"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Cargar menú inicial
                </button>
              )}
              <button
                onClick={() =>
                  setEditing({
                    cat: filterCat !== "all" ? filterCat : "chilena",
                    name_es: "",
                    name_en: "",
                    name_pt: "",
                    desc_es: "",
                    desc_en: "",
                    desc_pt: "",
                    price: 7200,
                    available: true,
                    featured: true,
                    image: "",
                  })
                }
                className="px-4 py-2 rounded-full text-xs font-black text-[#141414] flex items-center gap-1.5 bg-[#F4A602]"
              >
                <Plus className="w-3.5 h-3.5" />
                Nuevo plato
              </button>
            </div>
          </div>

          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="🔍 Buscar plato o categoría..."
            className="w-full mb-4 px-4 py-3 rounded-xl bg-white border border-gray-300 text-sm text-[#141414] focus:outline-none focus:border-black"
          />

          <div className="space-y-2.5">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 bg-[#F7F8FA] rounded-xl p-3"
              >
                <div className="flex items-center gap-3 min-w-0 text-left">
                  <div className="w-11 h-11 rounded-full bg-white overflow-hidden flex items-center justify-center border border-gray-200 shrink-0">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name_es}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="w-4 h-4 text-gray-500" />
                    )}
                  </div>
                  <div className="min-w-0 text-left">
                    <p className="text-sm font-bold truncate text-[#141414] text-left">
                      {item.name_es}
                    </p>
                    <p className="text-xs text-gray-500 tabular-nums text-left">
                      {formatCLP(item.price)} · {item.cat}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleAvailable(item)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                      item.available
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {item.available ? "Disponible" : "Agotado"}
                  </button>
                  <button
                    onClick={() => setEditing({ ...item })}
                    className="p-2 rounded-full bg-white border border-gray-200 text-gray-600"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-2 rounded-full bg-white border border-gray-200 text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {editing && (
        <div className="fixed inset-0 z-40 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={saveItem}
            className="w-full max-w-lg bg-white rounded-2xl p-6 max-h-[90vh] overflow-y-auto space-y-3"
          >
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <h3 className="font-extrabold text-base">
                {editing.id ? "Editar plato" : "Nuevo plato"}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-full bg-[#F2F3F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Categoría</span>
                <select
                  value={editing.cat}
                  onChange={(e) => setEditing((p) => ({ ...p, cat: e.target.value }))}
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                >
                  {INITIAL_CATEGORIES.filter((c) => c.id !== "destacados").map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.es}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Precio (CLP)</span>
                <input
                  type="number"
                  value={editing.price}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, price: Number(e.target.value) || 0 }))
                  }
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs text-gray-500">Nombre (ES) *</span>
              <input
                required
                value={editing.name_es}
                onChange={(e) => setEditing((p) => ({ ...p, name_es: e.target.value }))}
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
            </label>

            <div className="grid sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-gray-500">Nombre (EN)</span>
                <input
                  value={editing.name_en}
                  onChange={(e) => setEditing((p) => ({ ...p, name_en: e.target.value }))}
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-gray-500">Nombre (PT)</span>
                <input
                  value={editing.name_pt}
                  onChange={(e) => setEditing((p) => ({ ...p, name_pt: e.target.value }))}
                  className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs text-gray-500">Descripción (ES)</span>
              <textarea
                rows={2}
                value={editing.desc_es}
                onChange={(e) => setEditing((p) => ({ ...p, desc_es: e.target.value }))}
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
            </label>

            <label className="block">
              <span className="text-xs text-gray-500">Foto (URL o subir archivo)</span>
              <input
                placeholder="https://..."
                value={editing.image}
                onChange={(e) => setEditing((p) => ({ ...p, image: e.target.value }))}
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="mt-2 text-xs text-gray-500"
              />
            </label>
            <label className="block">
              <span className="text-xs text-gray-500">Video corto (.mp4 URL)</span>
              <input
                placeholder="https://.../mi-video.mp4"
                value={editing.video || ""}
                onChange={(e) => setEditing((p) => ({ ...p, video: e.target.value }))}
                className="mt-1 w-full rounded-xl bg-[#F2F3F5] px-3 py-2 text-sm outline-none"
              />
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoUpload}
                disabled={uploadingVideo}
                className="mt-2 text-xs text-gray-500"
              />
              {uploadingVideo && (
                <span className="mt-1 block text-xs text-gray-500">Subiendo video...</span>
              )}
            </label>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-full bg-[#F2F3F5] text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full text-xs font-black text-[#141414] flex items-center gap-1.5 bg-[#F4A602]"
              >
                <Check className="w-3.5 h-3.5" />
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { AnimatePresence, motion, MotionConfig, useDragControls } from "framer-motion";
import {
  Heart,
  Search,
  Plus,
  Minus,
  ShoppingBag,
  X,
  Check,
  Flame,
  Snowflake,
  LayoutGrid,
  UtensilsCrossed,
  Microwave,
  Soup,
  Coffee,
  CakeSlice,
  Mail,
  Eye,
  EyeOff,
  LoaderCircle,
  MessageCircle,
} from "lucide-react";
import { supabase } from "./supabaseClient";
import AdminDashboard from "./AdminDashboard";
import Input from "./components/motion/Input";
import {
  registrarEvento,
  registrarSesion,
  marcarLikeLocal,
  quitarLikeLocal,
  observarImpresionProducto,
  obtenerResumenLikes,
} from "./analytics";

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
  let splashDarkMode = false;
  if (isAdminRoute && typeof window !== "undefined") {
    try {
      splashDarkMode = localStorage.getItem("linaje-admin-dark-mode") === "true";
    } catch {
      splashDarkMode = false;
    }
  }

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

  if (loading && isAdminRoute) {
    return (
      <div className={`fixed inset-0 z-[100] flex min-h-screen flex-col items-center justify-center px-6 ${splashDarkMode ? "bg-[#0A0A0A] text-white" : "bg-[#F3F4F6] text-[#111111]"}`}>
        <motion.div
          className="relative mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-[28px] bg-[#ccff00] shadow-sm"
          aria-label="Linaje Studio"
          animate={{ boxShadow: ["0 4px 14px rgba(17,17,17,0.06)", "0 8px 26px rgba(204,255,0,0.22)", "0 4px 14px rgba(17,17,17,0.06)"] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <motion.span
            className="absolute inset-x-0 bottom-0 z-10 h-full bg-[#ccff00]"
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: ["inset(100% 0 0 0)", "inset(0% 0 0 0)"] }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
          <motion.img
            src="/logo-linaje.svg"
            alt="Linaje Studio"
            initial={{ opacity: 0, scale: 0.78, clipPath: "inset(100% 0 0 0)" }}
            animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="relative z-20 h-[76px] w-[76px] object-contain"
          />
        </motion.div>
        <p className={`text-sm font-semibold tracking-wide ${splashDarkMode ? "text-neutral-300" : "text-[#374151]"}`}>
          Cargando Menú Inteligente
        </p>
        <div className={`mt-5 h-[3px] w-40 overflow-hidden rounded-full ${splashDarkMode ? "bg-white/15" : "bg-[#111111]/10"}`}>
          <motion.div
            className="h-full w-2/5 rounded-full bg-[#ccff00]"
            animate={{ x: ["-100%", "250%"] }}
            transition={{ duration: 1.15, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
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

  return <ClientView localInfo={localInfo} items={items} mesa={mesa} loading={loading} />;
}

/* ==================== VISTA CLIENTE (MY TOLI - EDITORIAL PRO) ==================== */
function ClientView({ localInfo, items, mesa, loading = false }) {
  const localSlug = localInfo?.slug;
  const [lang, setLang] = useState("es");
  const [activeCat, setActiveCat] = useState("popular");
  const [activeTag, setActiveTag] = useState("all");
  const [query, setQuery] = useState("");
  const [headerScrolled, setHeaderScrolled] = useState(false);
  const [isDark, setIsDark] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const [selectedItem, setSelectedItem] = useState(null);
  const detailDragControls = useDragControls();
  const [cart, setCart] = useState({});
  const [showNote, setShowNote] = useState(false);
  const [likesConteo, setLikesConteo] = useState({});
  const [likedIds, setLikedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("liked_items_mytoli") || "[]").map(String);
    } catch {
      return [];
    }
  });
  const [likeToast, setLikeToast] = useState(null);
  const [likeAnimatingId, setLikeAnimatingId] = useState(null);
  const [ratedItemsToday, setRatedItemsToday] = useState(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      return JSON.parse(localStorage.getItem(`mytoli_ratings_${LOCAL_SLUG}_${today}`) || "{}");
    } catch {
      return {};
    }
  });
  const [ratingMessage, setRatingMessage] = useState("");
  const [ratingDismissedId, setRatingDismissedId] = useState(null);
  const [menuFeedback, setMenuFeedback] = useState(() => {
    try {
      return localStorage.getItem(`mytoli_menu_feedback_${LOCAL_SLUG}_${new Date().toISOString().slice(0, 10)}`) || "";
    } catch {
      return "";
    }
  });
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const likeToastTimeout = useRef(null);
  const productsRef = useRef(null);

  useEffect(() => () => clearTimeout(likeToastTimeout.current), []);

  useEffect(() => {
    const handleScroll = () => setHeaderScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const updateTheme = (event) => setIsDark(event.matches);
    mediaQuery.addEventListener?.("change", updateTheme);
    return () => mediaQuery.removeEventListener?.("change", updateTheme);
  }, []);

  useEffect(() => {
    registrarSesion(LOCAL_SLUG);
  }, []);

  useEffect(() => {
    if (!localSlug) return;

    obtenerResumenLikes(localSlug).then(({ conteo }) => {
      setLikesConteo(conteo);
    });
  }, [localSlug]);

  const t = UI[lang];
  const brand = "var(--toli-accent)";
  const dark = "var(--toli-cream)";
  const cream = "var(--toli-bg)";

  const getName = useCallback((item) =>
    (lang === "en" && item.name_en) ||
    (lang === "pt" && item.name_pt) ||
    item.name_es, [lang]);

  const getDesc = useCallback((item) =>
    (lang === "en" && item.desc_en) ||
    (lang === "pt" && item.desc_pt) ||
    item.desc_es, [lang]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCat = activeCat === "favorites"
        ? likedIds.includes(String(item.id))
        : activeCat === "all"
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
  }, [items, activeCat, activeTag, query, likedIds, getName, getDesc]);

  useEffect(() => {
    if (loading || !productsRef.current) return undefined;
    const cards = productsRef.current.querySelectorAll("[data-impression-id]");
    const cleanups = Array.from(cards, (card) => observarImpresionProducto(
      card,
      localSlug,
      card.getAttribute("data-impression-id")
    ));
    return () => cleanups.forEach((cleanup) => cleanup());
  }, [filteredItems, loading, localSlug]);

  const heroItems = useMemo(() => {
    const candidates = [...items]
      .filter((item) => item.available !== false)
      .sort((a, b) => {
        const likeDifference = (likesConteo[b.id] || 0) - (likesConteo[a.id] || 0);
        return likeDifference || Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      });
    const selected = candidates.filter((item) => item.featured || (likesConteo[item.id] || 0) > 0).slice(0, 3);
    return (selected.length ? selected : candidates).slice(0, 3);
  }, [items, likesConteo]);

  const recommendedIds = useMemo(() => {
    const byCategory = new Map();
    items.forEach((item) => {
      if (item.available === false) return;
      const category = item.cat || "MYTOLI";
      const previous = byCategory.get(category);
      const itemScore = (likesConteo[item.id] || 0) + (item.featured ? 1 : 0);
      const previousScore = previous ? (likesConteo[previous.id] || 0) + (previous.featured ? 1 : 0) : -1;
      if (!previous || itemScore > previousScore) byCategory.set(category, item);
    });
    return new Set(Array.from(byCategory.values(), (item) => String(item.id)));
  }, [items, likesConteo]);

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

  const handleLike = (e, item) => {
    e.stopPropagation();
    const id = String(item.id);
    const wasLiked = likedIds.includes(id);
    const nextLikedIds = wasLiked
      ? likedIds.filter((likedId) => likedId !== id)
      : [...likedIds, id];

    setLikedIds(nextLikedIds);
    try {
      localStorage.setItem("liked_items_mytoli", JSON.stringify(nextLikedIds));
    } catch {
      // El cambio visual sigue funcionando si el navegador bloquea localStorage.
    }

    setLikesConteo((current) => ({
      ...current,
      [item.id]: Math.max(0, (current[item.id] || 0) + (wasLiked ? -1 : 1)),
    }));
    if (wasLiked) {
      quitarLikeLocal(item.id);
      registrarEvento(localSlug, item.id, "unlike");
      setLikeToast(null);
      clearTimeout(likeToastTimeout.current);
      return;
    }

    marcarLikeLocal(item.id);
    setLikeAnimatingId(id);
    setTimeout(() => setLikeAnimatingId(null), 300);
    navigator.vibrate?.(10);
    setLikeToast({ itemId: item.id, name: getName(item) });
    clearTimeout(likeToastTimeout.current);
    likeToastTimeout.current = setTimeout(() => setLikeToast(null), 4000);
    registrarEvento(localSlug, item.id, "like");
  };

  const undoLike = () => {
    if (!likeToast) return;
    const item = items.find((dish) => String(dish.id) === String(likeToast.itemId));
    if (item) handleLike({ stopPropagation() {} }, item);
    clearTimeout(likeToastTimeout.current);
    setLikeToast(null);
  };

  const showAlternatives = (item) => {
    const alternative = items.find((dish) => dish.available !== false && dish.cat === item.cat)
      || items.find((dish) => dish.available !== false);
    setQuery("");
    setActiveTag("all");
    setActiveCat(alternative?.cat || "all");
    requestAnimationFrame(() => productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const suggestedItems = useMemo(() => {
    if (!selectedItem) return [];
    return [...items]
      .filter((item) => String(item.id) !== String(selectedItem.id) && item.available !== false)
      .sort((a, b) => {
        const aOtherCategory = a.cat !== selectedItem.cat;
        const bOtherCategory = b.cat !== selectedItem.cat;
        return Number(bOtherCategory) - Number(aOtherCategory)
          || (likesConteo[b.id] || 0) - (likesConteo[a.id] || 0)
          || Number(Boolean(b.featured)) - Number(Boolean(a.featured));
      })
      .slice(0, 2);
  }, [items, selectedItem, likesConteo]);

  const submitDishRating = (item, score) => {
    const today = new Date().toISOString().slice(0, 10);
    const nextRatings = { ...ratedItemsToday, [String(item.id)]: score };
    setRatedItemsToday(nextRatings);
    try {
      localStorage.setItem(`mytoli_ratings_${LOCAL_SLUG}_${today}`, JSON.stringify(nextRatings));
    } catch {
      // El agradecimiento sigue siendo inmediato aunque el almacenamiento esté bloqueado.
    }
    setRatingMessage(lang === "en" ? "Thanks for your feedback!" : lang === "pt" ? "Obrigado pela sua opinião!" : "¡Gracias por tu opinión!");
    registrarEvento(localSlug, item.id, "rating", { score });
  };

  const submitMenuFeedback = (score) => {
    const today = new Date().toISOString().slice(0, 10);
    setMenuFeedback(String(score));
    setFeedbackMessage(lang === "en" ? "Thanks for helping us improve." : lang === "pt" ? "Obrigado por nos ajudar a melhorar." : "Gracias por ayudarnos a mejorar.");
    try {
      localStorage.setItem(`mytoli_menu_feedback_${LOCAL_SLUG}_${today}`, String(score));
    } catch {
      // No bloquea el feedback si localStorage no está disponible.
    }
    registrarEvento(localSlug, null, "menu_feedback", { score });
  };

  const closeDishSheet = () => {
    setSelectedItem(null);
    setRatingMessage("");
    setRatingDismissedId(null);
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
    { id: "favorites", label: lang === "en" ? "❤️ Your favorites" : lang === "pt" ? "❤️ Seus favoritos" : "❤️ Tus favoritos" },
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
    <MotionConfig reducedMotion="user">
    <div className={`brand-mytoli toli-doodle-bg font-toli-body min-h-screen text-[var(--toli-cream)] ${isDark ? "" : "toli-light"}`}>
      <div className="mx-auto min-h-screen max-w-xl pb-24 shadow-xl">
        <header className="sticky top-0 z-30 h-[104px] border-b border-[var(--toli-border)] bg-[var(--toli-bg)]/95 px-4 backdrop-blur-md transition-colors">
          <div className="flex h-14 items-center justify-between gap-3">
            <motion.img
              src="/logo-mytoli.png"
              alt="My Toli"
              animate={{ height: headerScrolled ? 34 : 42 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="w-auto object-contain"
              onError={(event) => { event.currentTarget.style.display = "none"; }}
            />
            <div className="flex items-center rounded-full bg-[var(--toli-surface-2)] p-1" aria-label="Seleccionar idioma">
              {FLAGS.map((flag) => (
                <button key={flag.code} type="button" onClick={() => setLang(flag.code)} className={`min-h-8 min-w-9 rounded-full px-2 text-[10px] font-black transition ${lang === flag.code ? "bg-[var(--toli-accent)] text-[var(--toli-accent-dark)] shadow-sm" : "text-[var(--toli-muted)]"}`} aria-label={flag.code === "en" ? "English" : flag.code === "pt" ? "Português" : "Español"} aria-pressed={lang === flag.code}>
                  {flag.label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setShowNote(true)} className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--toli-border)] bg-[var(--toli-surface)]" aria-label={t.noteTitle}>
              <ShoppingBag size={17} />
              {cartCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--toli-accent)] px-1 text-[10px] font-black text-[var(--toli-accent-dark)]">{cartCount}</span>}
            </button>
          </div>
          <div className="flex h-9 items-center gap-2 rounded-xl border border-[var(--toli-border)] bg-[var(--toli-surface-2)] px-3 transition-colors focus-within:border-[var(--toli-accent)]">
            <Search size={16} className="shrink-0 opacity-50" />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} className="w-full bg-transparent text-xs outline-none placeholder:text-neutral-400" />
            {query && <button type="button" onClick={() => setQuery("")} className="flex h-7 w-7 items-center justify-center opacity-60" aria-label="Limpiar búsqueda"><X size={14} /></button>}
          </div>
        </header>

        <nav className="sticky top-[104px] z-20 border-b border-[var(--toli-border)] bg-[var(--toli-bg)]/95 backdrop-blur-md" aria-label={lang === "en" ? "Menu categories" : lang === "pt" ? "Categorias do menu" : "Categorías del menú"}>
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto px-2">
            {categories.map((category) => {
              const active = activeCat === category.id;
              const Icon = catIcons[category.id] || Heart;
              return (
                <button key={category.id} type="button" onClick={() => { setActiveCat(category.id); setActiveTag("all"); }} className={`relative flex min-h-12 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-[11px] font-bold transition-colors ${active ? "text-[var(--toli-cream)]" : "text-[var(--toli-muted)]"}`}>
                  {category.id === "favorites" ? <Heart size={14} className={active ? "fill-[var(--toli-accent)] text-[var(--toli-accent)]" : ""} /> : <Icon size={14} />}
                  {category.label}
                  {active && <motion.span layoutId="client-active-category" transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-[var(--toli-accent)]" />}
                </button>
              );
            })}
          </div>
        </nav>

        <main>
          <section className="px-4 pt-5" aria-label={lang === "en" ? "Today's favorites" : lang === "pt" ? "Favoritos de hoje" : "Favoritos de hoy"}>
            <div className="mb-3 flex items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--toli-accent)]">{localInfo?.nombre || "My Toli"}</p>
                <h1 className="font-toli-display mt-1 text-xl font-bold tracking-tight text-[var(--toli-cream)]">{lang === "en" ? "Today's favorites" : lang === "pt" ? "Favoritos de hoje" : "Favoritos de hoy"}</h1>
              </div>
              {mesa && <span className="whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-[var(--toli-muted)]">{t.table} {mesa}</span>}
            </div>
            <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2">
              {loading ? Array.from({ length: 2 }, (_, index) => <div key={index} className="h-36 w-[82%] shrink-0 snap-start animate-pulse rounded-2xl bg-[var(--toli-surface-2)]" />) : heroItems.map((item) => (
                <motion.button key={item.id} type="button" whileTap={{ scale: 0.98 }} onClick={() => { registrarEvento(localSlug, item.id, "vista"); setSelectedItem(item); setRatingMessage(""); setRatingDismissedId(null); }} className="relative h-36 w-[82%] shrink-0 snap-start overflow-hidden rounded-2xl bg-[var(--toli-surface)] text-left shadow-md">
                  {item.image && <img src={item.image} alt={getName(item)} loading="eager" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />}
                  <span className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/25 to-transparent" />
                  <span className="absolute bottom-3 left-4 right-3">
                    <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[var(--toli-accent)] px-2 py-0.5 text-[9px] font-black text-[var(--toli-accent-dark)]"><Heart size={10} className="fill-current" /> {likesConteo[item.id] || 0} {lang === "en" ? "likes" : lang === "pt" ? "curtidas" : "likes"}</span>
                    <span className="font-toli-display block line-clamp-2 text-base font-bold leading-tight text-white">{getName(item)}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </section>

          <section className="px-4 pb-3 pt-4">
            <div className="flex items-end justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--toli-muted)]">{lang === "en" ? "Explore" : lang === "pt" ? "Explore" : "Explora"}</p>
                <h2 className="font-toli-display mt-1 text-lg font-bold text-[var(--toli-cream)]">{activeCategoryLabel}</h2>
              </div>
              <span className="whitespace-nowrap pb-0.5 text-[10px] font-semibold text-[var(--toli-muted)]">{filteredItems.length} {lang === "en" ? "dishes" : lang === "pt" ? "pratos" : "platos"}</span>
            </div>
          </section>

          <section ref={productsRef} className="scroll-mt-40 px-4 pb-8" aria-label={activeCategoryLabel}>
            {loading ? (
              <div className="grid grid-cols-2 gap-3">
                {Array.from({ length: 6 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl bg-[var(--toli-surface)]"><div className="aspect-[4/5] animate-pulse bg-[var(--toli-surface-2)]" /><div className="space-y-2 p-3"><div className="h-3 w-4/5 animate-pulse rounded bg-[var(--toli-surface-2)]" /><div className="h-3 w-2/5 animate-pulse rounded bg-[var(--toli-surface-2)]" /></div></div>)}
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-3xl border border-[var(--toli-border)] bg-[var(--toli-surface)] px-5 py-10 text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--toli-accent)]/20 text-[var(--toli-accent)]"><Search size={20} /></div>
                <p className="text-sm font-bold text-[var(--toli-cream)]">{activeCat === "favorites" ? (lang === "en" ? "No favorites saved yet" : lang === "pt" ? "Você ainda não salvou favoritos" : "Aún no tienes favoritos guardados") : t.noResults}</p>
                <p className="mt-1 text-xs text-[var(--toli-muted)]">{lang === "en" ? "Browse the full menu and save dishes you love." : lang === "pt" ? "Veja o cardápio e salve os pratos que você gosta." : "Explora la carta y guarda los platos que más te gustan."}</p>
                <button type="button" onClick={() => { setActiveCat("all"); setActiveTag("all"); setQuery(""); }} className="mt-4 rounded-full bg-[var(--toli-accent)] px-4 py-2.5 text-xs font-black text-[var(--toli-accent-dark)]">{lang === "en" ? "View full menu" : lang === "pt" ? "Ver cardápio completo" : "Ver toda la carta"}</button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {filteredItems.map((item, index) => {
                  const id = String(item.id);
                  const isLiked = likedIds.includes(id);
                  const isAvailable = item.available !== false;
                  const animateOnEntry = index < 4;
                  return (
                    <motion.article data-impression-id={id} key={item.id} initial={animateOnEntry ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1], delay: animateOnEntry ? index * 0.04 : 0 }} onClick={() => { registrarEvento(localSlug, item.id, "vista"); if (!isAvailable) registrarEvento(localSlug, item.id, "out_of_stock_view"); setSelectedItem(item); setRatingMessage(""); setRatingDismissedId(null); }} className="overflow-hidden rounded-2xl border border-[var(--toli-border)] bg-[var(--toli-surface)] shadow-sm">
                      <div className="relative aspect-[4/5] overflow-hidden bg-neutral-200">
                        {item.image ? <img src={item.image} alt={`${getName(item)} — ${localInfo?.nombre || "My Toli"}`} loading="lazy" className={`h-full w-full object-cover ${isAvailable ? "" : "grayscale opacity-60"}`} /> : <div className="flex h-full w-full items-center justify-center bg-[var(--toli-surface-2)] text-xs font-black tracking-widest text-[var(--toli-muted)]">MYTOLI</div>}
                        {recommendedIds.has(id) && <span className="toli-tape absolute left-2 top-2 text-[9px]">{lang === "en" ? "Recommended" : lang === "pt" ? "Recomendado" : "Recomendado"}</span>}
                        {!isAvailable && <span className="absolute bottom-2 left-2 rounded-full bg-black/80 px-2 py-1 text-[9px] font-black text-white">{lang === "en" ? "Sold out today" : lang === "pt" ? "Esgotado hoje" : "Agotado hoy"}</span>}
                        <motion.button type="button" onClick={(event) => handleLike(event, item)} whileTap={{ scale: 0.92 }} animate={likeAnimatingId === id ? { scale: [1, 1.15, 1] } : { scale: 1 }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }} className={`absolute right-2 top-2 flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2.5 shadow-md backdrop-blur-md ${isLiked ? "bg-[var(--toli-accent)] text-[var(--toli-accent-dark)]" : "bg-[var(--toli-surface)] text-[var(--toli-cream)]"}`} aria-label={isLiked ? (lang === "en" ? "Unlike dish" : "Quitar de tus favoritos") : (lang === "en" ? "Like dish" : "Agregar a tus favoritos")} aria-pressed={isLiked}>
                          <Heart size={17} className={isLiked ? "fill-current" : ""} />
                          <span className="text-xs font-black tabular-nums">{likesConteo[item.id] || 0}</span>
                        </motion.button>
                      </div>
                      <div className="p-3">
                        <div className="flex items-start justify-between gap-1.5">
                          <h3 className="font-toli-display line-clamp-2 min-h-10 flex-1 text-sm font-bold leading-tight text-[var(--toli-cream)]">{getName(item)}</h3>
                          <span className="font-toli-display shrink-0 whitespace-nowrap text-xs font-bold tabular-nums text-[var(--toli-accent)]">{formatPrice(item.price, lang)}</span>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-1.5">
                          <span className="max-w-full truncate rounded-full bg-[var(--toli-surface-2)] px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-[var(--toli-muted)]">{item.cat || "MYTOLI"}</span>
                        </div>
                        {!isAvailable && <button type="button" onClick={(event) => { event.stopPropagation(); registrarEvento(localSlug, item.id, "agotado"); showAlternatives(item); }} className="mt-2 w-full rounded-full bg-[var(--toli-surface-2)] px-2.5 py-2 text-[10px] font-bold text-[var(--toli-cream)]">{lang === "en" ? "See alternatives" : lang === "pt" ? "Ver alternativas" : "Ver alternativas"}</button>}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </section>
          <section className="mx-4 mb-8 rounded-3xl border border-[var(--toli-border)] bg-[var(--toli-surface)] px-5 py-6 text-center" aria-labelledby="menu-feedback-title">
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[var(--toli-muted)]">{localInfo?.nombre || "My Toli"}</p>
            <h2 id="menu-feedback-title" className="font-toli-display mt-1 text-base font-bold text-[var(--toli-cream)]">{lang === "en" ? "Did you enjoy the menu?" : lang === "pt" ? "Gostou do cardápio?" : "¿Te gustó la carta?"}</h2>
            {menuFeedback ? <p role="status" className="mt-3 text-xs font-semibold text-[var(--toli-accent)]">{feedbackMessage || (lang === "en" ? "Thanks for helping us improve." : lang === "pt" ? "Obrigado pela sua opinião!" : "¡Gracias por tu opinión!")}</p> : <div className="mt-2 flex justify-center gap-1">{[1, 2, 3, 4, 5].map((score) => <button key={score} type="button" onClick={() => submitMenuFeedback(score)} className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-2xl text-[var(--toli-accent)] transition-transform active:scale-90" aria-label={lang === "en" ? `Rate the menu ${score} out of 5` : lang === "pt" ? `Avaliar o cardápio com ${score} de 5` : `Calificar la carta con ${score} de 5`}>☆</button>)}</div>}
            <p className="mt-3 text-[11px] font-semibold tracking-wide text-[var(--toli-muted)]">Av. Sazié 1978 · Comida Casera</p>
            {(localInfo?.whatsapp || localInfo?.telefono || localInfo?.phone || localInfo?.instagram || localInfo?.facebook) && <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[var(--toli-border)] pt-4 text-[11px] font-semibold text-[var(--toli-muted)]">
              {(localInfo.whatsapp || localInfo.telefono || localInfo.phone) && <a href={`https://wa.me/${String(localInfo.whatsapp || localInfo.telefono || localInfo.phone).replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5" aria-label={lang === "en" ? "Contact the restaurant on WhatsApp" : lang === "pt" ? "Fale com o restaurante pelo WhatsApp" : "Contactar al local por WhatsApp"}><MessageCircle size={15} /> WhatsApp</a>}
              {localInfo.instagram && <a href={/^https?:\/\//i.test(localInfo.instagram) ? localInfo.instagram : `https://instagram.com/${String(localInfo.instagram).replace(/^@/, "")}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">Instagram</a>}
              {localInfo.facebook && <a href={/^https?:\/\//i.test(localInfo.facebook) ? localInfo.facebook : `https://facebook.com/${localInfo.facebook}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">Facebook</a>}
            </div>}
            <p className="mt-5 text-[9px] font-semibold tracking-[0.18em] text-[var(--toli-muted)]">{lang === "en" ? "Made with care by" : lang === "pt" ? "Feito com carinho por" : "Hecho con cariño por"} <span className="ml-1 font-black uppercase tracking-[0.24em] text-[var(--toli-cream)]">Linaje Studio</span></p>
          </section>
        </main>

        <AnimatePresence>
          {likeToast && <motion.div role="status" initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.96 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 items-center justify-between gap-4 rounded-2xl bg-[var(--toli-surface)] px-4 py-3 text-xs font-semibold text-[var(--toli-cream)] shadow-xl backdrop-blur-md">
            <span className="min-w-0 truncate">{lang === "en" ? `You liked ${likeToast.name}` : lang === "pt" ? `Você gostou de ${likeToast.name}` : `Te gustó ${likeToast.name}`}</span>
            <button type="button" onClick={undoLike} className="shrink-0 whitespace-nowrap font-black text-[var(--toli-accent)]">{lang === "en" ? "Undo" : lang === "pt" ? "Desfazer" : "Deshacer"}</button>
          </motion.div>}
        </AnimatePresence>

        {/* Bottom sheet de detalle del plato */}
        <AnimatePresence>
          {selectedItem &&
          (() => {
            const hasVideo = Boolean(selectedItem.video);
            const itemId = String(selectedItem.id);
            const itemLiked = likedIds.includes(itemId);
            const itemRating = ratedItemsToday[itemId];
            const rawTags = selectedItem.tags || selectedItem.alergens || selectedItem.alergenos || selectedItem.allergens || [];
            const detailTags = (Array.isArray(rawTags) ? rawTags : String(rawTags).split(/[,|]/))
              .map((tag) => typeof tag === "string" ? tag.trim() : tag?.[lang] || tag?.es || tag?.name)
              .filter(Boolean);
            const detailsText = `${getDesc(selectedItem) || ""} ${detailTags.join(" ")}`.toLowerCase();
            const isColdDish = /fr[ií]o|cold|gelad|bebida|ensalada/.test(detailsText);
            const TemperatureIcon = isColdDish ? Snowflake : Flame;
            const temperatureLabel = /caliente|hot|quente/.test(detailsText)
              ? (lang === "en" ? "Served hot" : lang === "pt" ? "Servido quente" : "Se sirve caliente")
              : isColdDish
                ? (lang === "en" ? "Served cold" : lang === "pt" ? "Servido frio" : "Se sirve frío")
                : (lang === "en" ? "Fresh daily" : lang === "pt" ? "Preparado no dia" : "Preparado al día");
            const accompaniment = /arroz|rice/.test(detailsText)
              ? (lang === "en" ? "With rice" : lang === "pt" ? "Con arroz" : "Con arroz")
              : /pur[eé]|potato/.test(detailsText)
                ? (lang === "en" ? "With potatoes" : lang === "pt" ? "Com batata" : "Con puré")
                : INITIAL_CATEGORIES.find((category) => category.id === selectedItem.cat)?.[lang]
                  || selectedItem.cat
                  || (lang === "en" ? "House recipe" : lang === "pt" ? "Receita da casa" : "Receta de la casa");

            return (
              <motion.div
                key="selected-item-modal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={closeDishSheet}
                className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:p-4"
                aria-label={lang === "en" ? "Close dish details" : lang === "pt" ? "Fechar detalhes do prato" : "Cerrar detalle del plato"}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="dish-sheet-title"
                  drag="y"
                  dragControls={detailDragControls}
                  dragListener={false}
                  dragDirectionLock
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.65 }}
                  onDragEnd={(_, info) => {
                    if (info.offset.y > 110 || info.velocity.y > 650) closeDishSheet();
                  }}
                  onClick={(event) => event.stopPropagation()}
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ type: "spring", stiffness: 320, damping: 34, mass: 0.85 }}
                  className="max-h-[92dvh] w-full max-w-xl overflow-hidden rounded-t-[32px] bg-[var(--toli-surface)] text-[var(--toli-cream)] shadow-2xl"
                >
                  <div className="max-h-[92dvh] overflow-y-auto overscroll-contain">
  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--toli-surface-2)]">
    {/* Carrusel: Imagen principal + Video (si existe) */}
    <div className="flex h-full w-full snap-x snap-mandatory overflow-x-auto no-scrollbar">
      {/* Slide 1: Imagen */}
      <div className="h-full w-full shrink-0 snap-center">
        {selectedItem.image ? (
          <img
            src={selectedItem.image}
            alt={`${getName(selectedItem)} — ${localInfo?.nombre || "My Toli"}`}
            className={`h-full w-full object-cover ${selectedItem.available === false ? "grayscale opacity-70" : ""}`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm font-black tracking-widest text-neutral-500">
            {localInfo?.nombre || "My Toli"}
          </div>
        )}
      </div>

      {/* Slide 2: Video (solo si el plato tiene video) */}
      {(selectedItem.video || selectedItem.video_url) && (
        <div className="h-full w-full shrink-0 snap-center bg-black">
          <video
            src={selectedItem.video || selectedItem.video_url}
            controls
            playsInline
            muted
            loop
            autoPlay
            className="h-full w-full object-cover"
          />
        </div>
      )}
    </div>

    {/* Degradado sutil */}
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20" />

    {/* Asa para arrastrar (drag handle) */}
    <div
      onPointerDown={(event) => detailDragControls.start(event)}
      className="absolute left-1/2 top-0 z-10 flex h-10 w-16 -translate-x-1/2 touch-none items-center justify-center"
      aria-hidden="true"
    >
      <span className="h-1.5 w-10 rounded-full bg-white/80" />
    </div>

    {/* Botón Cerrar X */}
    <button
      type="button"
      onClick={closeDishSheet}
      className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-black/65 text-white shadow-md backdrop-blur-sm"
      aria-label={lang === "en" ? "Close details" : lang === "pt" ? "Fechar detalhes" : "Cerrar detalle"}
    >
      <X size={20} aria-hidden="true" />
    </button>

    {/* Indicador de carrusel (solo si hay video) */}
    {(selectedItem.video || selectedItem.video_url) && (
      <div className="pointer-events-none absolute bottom-10 left-1/2 z-[2] flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 backdrop-blur-sm">
        <span className="h-1.5 w-4 rounded-full bg-[var(--toli-accent)]" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/60" />
      </div>
    )}

    {/* Curva orgánica */}
    <svg className="pointer-events-none absolute -bottom-px left-0 z-[1] h-10 w-full" viewBox="0 0 720 64" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 40C125 60 190 6 330 25C470 45 560 58 720 18V64H0V40Z" fill="var(--toli-surface)" />
    </svg>
  </div>

                  <div className="relative z-[2] space-y-5 bg-[var(--toli-surface)] px-5 pb-7 pt-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {selectedItem.featured && <span className="toli-tape mb-2 text-[9px]">{lang === "en" ? "Recommended" : lang === "pt" ? "Recomendado" : "Recomendado"}</span>}
                        <h2 id="dish-sheet-title" className="font-toli-display text-2xl font-bold leading-tight text-[var(--toli-cream)]">{getName(selectedItem)}</h2>
                      </div>
                      <span className="font-toli-display shrink-0 whitespace-nowrap pt-1 text-lg font-bold tabular-nums text-[var(--toli-accent)]">{formatPrice(selectedItem.price, lang)}</span>
                    </div>
                    {selectedItem.portion && <p className="text-xs font-semibold text-[var(--toli-muted)]">{selectedItem.portion}</p>}
                    <p className="text-sm leading-relaxed text-[var(--toli-muted)]">{getDesc(selectedItem) || (lang === "en" ? "A house favorite, prepared fresh." : lang === "pt" ? "Um favorito da casa, preparado na hora." : "Un favorito de la casa, preparado al momento.")}</p>
                    {hasVideo && <video src={selectedItem.video} poster={selectedItem.image || undefined} controls playsInline preload="metadata" aria-label={lang === "en" ? `Video of ${getName(selectedItem)}` : lang === "pt" ? `Vídeo de ${getName(selectedItem)}` : `Video de ${getName(selectedItem)}`} className="aspect-video w-full rounded-2xl bg-black object-cover" />}
                    {detailTags.length > 0 && <div className="flex flex-wrap gap-2" aria-label={lang === "en" ? "Tags and allergens" : lang === "pt" ? "Tags e alérgenos" : "Etiquetas y alérgenos"}>{detailTags.map((tag, index) => <span key={`${tag}-${index}`} className="rounded-full border border-[var(--toli-border)] bg-[var(--toli-surface-2)] px-3 py-1.5 text-[11px] font-semibold text-[var(--toli-muted)]">{tag}</span>)}</div>}

                    <div className="grid grid-cols-3 divide-x divide-[var(--toli-border)] border-y border-[var(--toli-border)] py-3">
                      <div className="flex min-w-0 flex-col items-center gap-1.5 px-2 text-center">
                        <TemperatureIcon size={17} strokeWidth={1.6} className="text-[var(--toli-accent)]" aria-hidden="true" />
                        <span className="text-[9px] font-bold uppercase tracking-wide text-[var(--toli-muted)]">{lang === "en" ? "Temperature" : lang === "pt" ? "Temperatura" : "Temperatura"}</span>
                        <span className="text-[10px] font-semibold leading-tight text-[var(--toli-cream)]">{temperatureLabel}</span>
                      </div>
                      <div className="flex min-w-0 flex-col items-center gap-1.5 px-2 text-center">
                        <UtensilsCrossed size={17} strokeWidth={1.6} className="text-[var(--toli-accent)]" aria-hidden="true" />
                        <span className="text-[9px] font-bold uppercase tracking-wide text-[var(--toli-muted)]">{lang === "en" ? "Goes with" : lang === "pt" ? "Acompanha" : "Acompañamiento"}</span>
                        <span className="text-[10px] font-semibold leading-tight text-[var(--toli-cream)]">{accompaniment}</span>
                      </div>
                      <div className="flex min-w-0 flex-col items-center gap-1.5 px-2 text-center">
                        <Microwave size={17} strokeWidth={1.6} className="text-[var(--toli-accent)]" aria-hidden="true" />
                        <span className="text-[9px] font-bold uppercase tracking-wide text-[var(--toli-muted)]">{lang === "en" ? "Container" : lang === "pt" ? "Embalagem" : "Envase"}</span>
                        <span className="text-[10px] font-semibold leading-tight text-[var(--toli-cream)]">{lang === "en" ? "Microwave safe" : lang === "pt" ? "Apto para micro-ondas" : "Apto microondas"}</span>
                      </div>
                    </div>

                    <motion.button
                      key={`like-btn-${itemId}`}
                      type="button"
                      onClick={(event) => handleLike(event, selectedItem)}
                      whileTap={{ scale: 0.96 }}
                      animate={
                        likeAnimatingId === itemId
                          ? { scale: [1, 1.05, 1] }
                          : !itemLiked
                          ? { scale: [1, 1.03, 1, 1.02, 1] }
                          : { scale: 1 }
                      }
                      transition={
                        likeAnimatingId === itemId
                          ? { type: "spring", stiffness: 450, damping: 18 }
                          : { duration: 0.9, delay: 0.6, ease: "easeInOut" }
                      }
                      className={`relative flex min-h-12 w-full items-center justify-center gap-2 overflow-visible rounded-full border text-sm font-black transition-colors ${itemLiked ? "border-[var(--toli-accent)] bg-[var(--toli-accent)] text-[var(--toli-accent-dark)]" : "border-[var(--toli-border)] bg-[var(--toli-surface-2)] text-[var(--toli-cream)]"}`}
                      aria-pressed={itemLiked}
                      aria-label={itemLiked ? (lang === "en" ? `Remove ${getName(selectedItem)} from favorites` : `Quitar ${getName(selectedItem)} de favoritos`) : (lang === "en" ? `Like ${getName(selectedItem)}` : `Me gusta ${getName(selectedItem)}`)}
                    >
                      {/* Halo sutil de bienvenida si aún no tiene like */}
                      {!itemLiked && (
                        <motion.span
                          aria-hidden="true"
                          initial={{ opacity: 0, scale: 1 }}
                          animate={{ opacity: [0, 0.45, 0], scale: [1, 1.06, 1.12] }}
                          transition={{ duration: 0.95, delay: 0.6, ease: "easeOut" }}
                          className="pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--toli-accent)]"
                        />
                      )}

                      {/* Ícono de corazón con latido + micro-burst de 6 partículas */}
                      <span className="relative inline-flex items-center justify-center">
                        <motion.span
                          key={`heart-icon-${itemId}-${itemLiked ? "liked" : "unliked"}`}
                          animate={
                            likeAnimatingId === itemId
                              ? { scale: [1, 1.35, 1] }
                              : !itemLiked
                              ? { scale: [1, 1.24, 1, 1.16, 1] }
                              : { scale: 1 }
                          }
                          transition={
                            likeAnimatingId === itemId
                              ? { type: "spring", stiffness: 500, damping: 14 }
                              : { duration: 0.9, delay: 0.6, ease: "easeInOut" }
                          }
                          className="inline-flex"
                        >
                          <Heart size={19} className={itemLiked ? "fill-current" : ""} />
                        </motion.span>

                        {likeAnimatingId === itemId && itemLiked && (
                          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            {[
                              { x: -16, y: -14, color: "var(--toli-accent)" },
                              { x: 0, y: -20, color: "var(--toli-cream)" },
                              { x: 16, y: -14, color: "var(--toli-accent)" },
                              { x: -18, y: 10, color: "var(--toli-cream)" },
                              { x: 0, y: 18, color: "var(--toli-accent)" },
                              { x: 18, y: 10, color: "var(--toli-cream)" },
                            ].map((p, i) => (
                              <motion.span
                                key={i}
                                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                                animate={{ x: p.x, y: p.y, scale: [0, 1.15, 0], opacity: [1, 1, 0] }}
                                transition={{ duration: 0.42, ease: "easeOut" }}
                                style={{ backgroundColor: p.color }}
                                className="absolute h-1.5 w-1.5 rounded-full"
                              />
                            ))}
                          </span>
                        )}
                      </span>

                      {itemLiked ? (lang === "en" ? "Saved to favorites" : lang === "pt" ? "Salvo nos favoritos" : "Guardado en tus favoritos") : (lang === "en" ? "Add to favorites" : lang === "pt" ? "Adicionar aos favoritos" : "Agregar a favoritos")}
                      <span className="tabular-nums">{likesConteo[selectedItem.id] || 0}</span>
                    </motion.button>

                    <section className="rounded-2xl border border-[var(--toli-border)] bg-[var(--toli-surface)] p-4" aria-label={lang === "en" ? "Rate this dish" : lang === "pt" ? "Avalie este prato" : "Califica este plato"}>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[var(--toli-cream)]">{lang === "en" ? "Would you rate it?" : lang === "pt" ? "Que nota você dá?" : "¿Le das estrellas?"}</p>
                        {!itemRating && ratingDismissedId !== itemId && <button type="button" onClick={() => setRatingDismissedId(itemId)} className="min-h-11 px-2 text-[11px] font-semibold text-[var(--toli-muted)] underline underline-offset-2">{lang === "en" ? "Not now" : lang === "pt" ? "Agora não" : "Ahora no"}</button>}
                      </div>
                      {itemRating ? <p role="status" className="mt-1 text-xs font-semibold text-[var(--toli-accent)]">{ratingMessage || (lang === "en" ? "Thanks for your feedback!" : lang === "pt" ? "Obrigado pela sua opinião!" : "¡Gracias por tu opinión!")}</p> : ratingDismissedId !== itemId && <div className="mt-1 flex items-center gap-0.5">{[1, 2, 3, 4, 5].map((score) => <button key={score} type="button" onClick={() => submitDishRating(selectedItem, score)} className="flex min-h-11 min-w-11 items-center justify-center rounded-full text-2xl text-[var(--toli-accent)] transition-transform active:scale-90" aria-label={lang === "en" ? `${score} out of 5 stars` : lang === "pt" ? `${score} de 5 estrelas` : `${score} de 5 estrellas`}>☆</button>)}</div>}
                    </section>

                    {suggestedItems.length > 0 && <section aria-labelledby="cross-sell-title">
                      <div className="mb-3 flex items-center justify-between">
                        <h3 id="cross-sell-title" className="font-toli-display text-sm font-bold text-[var(--toli-cream)]">{lang === "en" ? "Pairs well with" : lang === "pt" ? "Combina com" : "Combina con"}</h3>
                        <span className="text-[10px] font-semibold text-[var(--toli-muted)]">{lang === "en" ? "You might like" : lang === "pt" ? "Você também pode gostar" : "También te puede gustar"}</span>
                      </div>
                      <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto pb-1">
                        {suggestedItems.map((suggestion) => <button key={suggestion.id} type="button" onClick={() => { registrarEvento(localSlug, suggestion.id, "substitute_click"); setSelectedItem(suggestion); setRatingMessage(""); setRatingDismissedId(null); }} className="flex min-w-[220px] snap-start items-center gap-3 rounded-2xl border border-[var(--toli-border)] bg-[var(--toli-surface-2)] p-2 text-left">
                          {suggestion.image ? <img src={suggestion.image} alt={`${getName(suggestion)} — ${localInfo?.nombre || "My Toli"}`} loading="lazy" className={`h-16 w-16 shrink-0 rounded-xl object-cover ${suggestion.available === false ? "grayscale opacity-60" : ""}`} /> : <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[var(--toli-surface-2)] text-[9px] font-black text-[var(--toli-muted)]">MYTOLI</span>}
                          <span className="min-w-0"><span className="font-toli-display block line-clamp-2 text-xs font-bold text-[var(--toli-cream)]">{getName(suggestion)}</span><span className="font-toli-display mt-1 block text-[11px] font-bold tabular-nums text-[var(--toli-accent)]">{formatPrice(suggestion.price, lang)}</span></span>
                        </button>)}
                      </div>
                    </section>}

                    <div className="flex items-center justify-between gap-3 border-t border-[var(--toli-border)] pt-4">
                      <div className="flex h-11 items-center gap-3 rounded-full border border-[var(--toli-border)] bg-[var(--toli-surface)] px-3">
                        <button type="button" onClick={() => updateQty(selectedItem.id, -1)} className="flex h-8 w-8 items-center justify-center" aria-label={lang === "en" ? "Remove one" : lang === "pt" ? "Remover um" : "Quitar uno"}><Minus size={16} /></button>
                        <span className="w-5 text-center text-sm font-bold tabular-nums">{cart[selectedItem.id] || 0}</span>
                        <button type="button" disabled={selectedItem.available === false} onClick={() => updateQty(selectedItem.id, 1)} className="flex h-8 w-8 items-center justify-center disabled:opacity-40" aria-label={lang === "en" ? "Add one" : lang === "pt" ? "Adicionar um" : "Agregar uno"}><Plus size={16} /></button>
                      </div>
                      <button type="button" disabled={selectedItem.available === false} onClick={() => { updateQty(selectedItem.id, 1); closeDishSheet(); }} className="min-h-12 flex-1 rounded-full bg-[var(--toli-accent)] px-4 text-sm font-black text-[var(--toli-accent-dark)] transition disabled:cursor-not-allowed disabled:opacity-50">{selectedItem.available === false ? t.soldOut : t.available}</button>
                    </div>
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
              className="w-full max-w-md rounded-t-[28px] p-6 max-h-[85vh] flex flex-col bg-[var(--toli-bg)] sm:rounded-[28px]"
              style={{ backgroundColor: cream, color: dark }}
            >
              <div className="flex items-center justify-between border-b border-[var(--toli-border)] pb-3">
                <div>
                  <h2 className="text-lg font-black">{t.noteTitle}</h2>
                  {mesa && (
                    <p className="text-xs font-semibold opacity-60">
                      {t.table} {mesa}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNote(false)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--toli-border)] bg-[var(--toli-surface)] text-[var(--toli-cream)]"
                  aria-label={lang === "en" ? "Close order" : lang === "pt" ? "Fechar pedido" : "Cerrar pedido"}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-4 space-y-2.5">
                {cartEntries.length === 0 ? (
                  <p className="text-sm opacity-60 text-center py-8">{t.noteEmpty}</p>
                ) : (
                  cartEntries.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-[var(--toli-border)] bg-[var(--toli-surface)] p-3"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="text-sm font-bold truncate">{getName(item)}</p>
                        <p className="text-xs text-[var(--toli-muted)] tabular-nums">
                          {formatPrice(item.price, lang)} × {qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100"
                          aria-label={lang === "en" ? `Remove one ${getName(item)}` : lang === "pt" ? `Remover um ${getName(item)}` : `Quitar uno de ${getName(item)}`}
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-sm font-bold w-4 text-center">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="flex h-11 w-11 items-center justify-center rounded-full text-[#141414]"
                          style={{ backgroundColor: brand }}
                          aria-label={lang === "en" ? `Add one ${getName(item)}` : lang === "pt" ? `Adicionar um ${getName(item)}` : `Agregar uno de ${getName(item)}`}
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
                    <span className="font-toli-display text-2xl font-bold tabular-nums text-[var(--toli-accent)]">
                      {formatPrice(cartTotal, lang)}
                    </span>
                  </div>
                  <p className="text-xs opacity-60 mb-3">{t.showWaiter}</p>
                      {lang !== "es" && (
                    <p className="mb-3 rounded-xl border border-[var(--toli-border)] bg-[var(--toli-surface-2)] px-3 py-2 text-[11px] font-medium text-[var(--toli-cream)]">
                      {t.currencyNote}
                    </p>
                  )}
                  <button
                    onClick={() => setCart({})}
                    className="w-full rounded-full py-3 text-sm font-bold text-[var(--toli-accent-dark)]"
                    style={{ backgroundColor: brand }}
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
    </MotionConfig>
  );
}

/* ==================== PANEL ADMIN (/admin) ==================== */
function AdminView({ localInfo, setLocalInfo, items, refresh }) {
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const emailError = email.length > 0 && !email.includes("@")
    ? "Ingresa un correo válido."
    : undefined;

  const setAdminAnalyticsFlag = useCallback((isAdmin) => {
    try {
      if (isAdmin) {
        localStorage.setItem("es_admin_linaje", "true");
      } else {
        localStorage.removeItem("es_admin_linaje");
      }
    } catch {
      // Si el almacenamiento está bloqueado, la sesión sigue funcionando normalmente.
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAdminAnalyticsFlag(Boolean(session));
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setAdminAnalyticsFlag(Boolean(session));
    });

    return () => subscription.unsubscribe();
  }, [setAdminAnalyticsFlag]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (emailError) return;

    setLoginSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError("Correo o contraseña incorrectos.");
      else if (data.session) setAdminAnalyticsFlag(true);
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    setAdminAnalyticsFlag(false);
    await supabase.auth.signOut();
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

  const seedMenu = async () => {
    setSaving(true);
    await supabase.from("platos").insert(SEED_ITEMS);
    await refresh();
    setSaving(false);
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
      <div className="flex min-h-screen w-full items-center justify-center bg-[#09090B] px-4 py-8">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm space-y-5 rounded-3xl border border-neutral-800 bg-[#141416] p-6 shadow-2xl sm:p-8"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ccff00] shadow-[0_0_28px_rgba(204,255,0,0.12)]">
              <img src="/logo-linaje.svg" alt="Linaje Studio" className="h-12 w-12 object-contain" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white">Admin · My Toli</h1>
            <p className="mt-2 text-sm leading-relaxed text-neutral-300">
              Ingresa con tu correo y contraseña para editar tu carta.
            </p>
          </div>
          {authError && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {authError}
            </p>
          )}
          <Input
            label="Correo electrónico"
            type="email"
            required
            name="email"
            autoComplete="email"
            value={email}
            onChange={setEmail}
            placeholder="tu-correo@ejemplo.cl"
            leftIcon={Mail}
            error={emailError}
            reserveErrorLine
          />
          <Input
            label="Contraseña"
            type={showPassword ? "text" : "password"}
            required
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={setPassword}
            placeholder="Ingresa tu contraseña"
            reserveErrorLine
            rightIcon={(
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-white/5 hover:text-[#ccff00]"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            )}
          />
          <motion.button
            type="submit"
            disabled={loginSubmitting || Boolean(emailError) || !email || !password}
            whileTap={{ scale: 0.96 }}
            whileHover={{ boxShadow: "0 0 22px rgba(204,255,0,0.24)" }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="glow-border mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ccff00] py-3 text-sm font-black text-[#111111] transition hover:shadow-[0_0_22px_rgba(204,255,0,0.24)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loginSubmitting ? <LoaderCircle size={17} className="animate-spin" /> : null}
            Ingresar al panel
          </motion.button>
        </form>
      </div>
    );
  }

  const openNewItem = () =>
    setEditing({
      cat: "chilena",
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
      video: "",
    });

  const openEditItem = (item) => setEditing({ ...item });

  return (
    <>
      <AdminDashboard
        localInfo={localInfo}
        setLocalInfo={setLocalInfo}
        items={items}
        refresh={refresh}
        onLogout={handleLogout}
        onNewItem={openNewItem}
        onEditItem={openEditItem}
        onSeedMenu={seedMenu}
        localSlug={LOCAL_SLUG}
      />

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
    </>
  );
}
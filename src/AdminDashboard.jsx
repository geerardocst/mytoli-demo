import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import {
  User,
  Heart,
  Eye,
  AlertTriangle,
  Clock,
  Search,
  Plus,
  QrCode,
  Download,
  ExternalLink,
  LogOut,
  Pencil,
  Trash2,
  Lock,
  LayoutGrid,
  Sun,
  Moon,
} from "lucide-react";
import { supabase } from "./supabaseClient";
import { obtenerEstadisticasMes, registrarEvento } from "./analytics";

// Colores corporativos Linaje Studio: 50% blanco, 30% verde lima, 20% negro
const LIME = "#ccff00";

function AnimatedNumber({ value, className = "", delay = 0 }) {
  return (
    <motion.span
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {value}
    </motion.span>
  );
}

function RankingDetail({ title, subtitle, icon: Icon, rows, itemsById, emptyText, onMarkAvailable, darkMode }) {
  const maxTotal = rows[0]?.total || 1;

  return (
    <motion.section
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      className={`dashboard-surface rounded-3xl border bg-white p-5 shadow-sm md:p-8 ${darkMode ? "dashboard-dark" : "border-neutral-200/80"}`}
    >
      <header className="mb-6 flex items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ccff00]/30 text-[#111111]">
          <Icon size={22} />
        </span>
        <div>
          <h1 className="dashboard-text text-xl font-black text-[#111111] md:text-2xl">{title}</h1>
          <p className="dashboard-subtitle mt-1 text-sm text-neutral-600">{subtitle}</p>
        </div>
      </header>

      {rows.length === 0 ? (
        <p className="dashboard-muted rounded-2xl bg-[#F3F4F6] px-4 py-8 text-center text-sm text-neutral-600">
          {emptyText}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.map((row, index) => {
            const item = itemsById[row.plato_id];
            const pct = Math.max(4, Math.round((row.total / maxTotal) * 100));
            const unavailable = item && !item.available;

            return (
              <motion.article
                key={row.plato_id}
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
                className="dashboard-muted grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-[#F3F4F6] p-3 md:grid-cols-[64px_minmax(0,1fr)_auto] md:gap-4 md:p-4"
              >
                {item?.image || item?.img ? (
                  <img
                    src={item.image || item.img}
                    alt={item.name_es || `Plato ${row.plato_id}`}
                    className="h-12 w-12 rounded-xl object-cover md:h-16 md:w-16"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[10px] font-bold text-neutral-400 md:h-16 md:w-16">
                    PLATO
                  </div>
                )}

                <div className="min-w-0">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <h2 className="dashboard-text truncate text-sm font-bold text-[#111111] md:text-base">
                      {item?.name_es || `Plato #${row.plato_id}`}
                    </h2>
                    <motion.span key={`${row.plato_id}-${row.total}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }} className="dashboard-text shrink-0 text-sm font-black tabular-nums text-[#111111]">
                      {row.total}
                    </motion.span>
                  </div>
                  <div className="dashboard-progress-track h-2 overflow-hidden rounded-full bg-white">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
                      className="h-full rounded-full bg-[#ccff00]"
                    />
                  </div>
                </div>

                {onMarkAvailable && item && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.9 }}
                    whileHover={{ scale: 1.04 }}
                    disabled={!unavailable}
                    onClick={() => onMarkAvailable(item)}
                    className={`rounded-full px-3 py-2 text-[11px] font-bold transition disabled:cursor-default ${
                      unavailable
                        ? "bg-[#111111] text-white"
                        : "bg-[#ccff00]/40 text-[#111111]"
                    }`}
                  >
                    {unavailable ? "Marcar Disponible" : "Disponible hoy"}
                  </motion.button>
                )}
              </motion.article>
            );
          })}
        </div>
      )}
    </motion.section>
  );
}

export default function AdminDashboard({
  localInfo,
  setLocalInfo,
  items,
  refresh,
  onLogout,
  onNewItem,
  onEditItem,
  onSeedMenu,
  localSlug,
}) {
  const [activeBubble, setActiveBubble] = useState("overview"); // overview | perfil | likes | vistas | agotados | horarios
  const [search, setSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("Todos");
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem("linaje-admin-dark-mode") === "true";
    } catch {
      return false;
    }
  });

  const isPro = localInfo?.plan === "pro";

  useEffect(() => {
    try {
      localStorage.setItem("linaje-admin-dark-mode", String(darkMode));
    } catch {
      // Si el almacenamiento está bloqueado, el tema se conserva en memoria.
    }
  }, [darkMode]);

  // Reloj en vivo (fecha y hora)
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);

  // Cargar estadísticas de Supabase
  useEffect(() => {
    let mounted = true;
    const slug = localInfo?.slug || localSlug;
    if (!slug) return;
    obtenerEstadisticasMes(slug)
      .then((res) => {
        if (mounted) setStats(res);
      })
      .finally(() => {
        if (mounted) setLoadingStats(false);
      });
    return () => {
      mounted = false;
    };
  }, [localInfo?.slug, localSlug, items]);

  // Mapa rápido ID -> plato para cruzar los rankings
  const itemsById = useMemo(() => {
    const map = {};
    (items || []).forEach((it) => {
      map[it.id] = it;
    });
    return map;
  }, [items]);

  // Categorías únicas
  const categories = useMemo(() => {
    const cats = new Set((items || []).map((i) => i.cat).filter(Boolean));
    return ["Todos", ...Array.from(cats)];
  }, [items]);

  // Filtrado rápido de platos
  const filteredItems = useMemo(() => {
    return (items || []).filter((it) => {
      const matchCat = selectedCat === "Todos" || it.cat === selectedCat;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        (it.name_es || "").toLowerCase().includes(q) ||
        (it.cat || "").toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [items, search, selectedCat]);

  const toggleAvailable = async (item) => {
    await supabase
      .from("platos")
      .update({ available: !item.available })
      .eq("id", item.id);
    if (item.available) {
      await registrarEvento(localInfo?.slug || localSlug, item.id, "agotado");
    }
    refresh();
  };

  const deleteItem = async (id) => {
    await supabase.from("platos").delete().eq("id", id);
    refresh();
  };

  const saveLocalField = async (patch) => {
    setLocalInfo((prev) => ({ ...prev, ...patch }));
    await supabase
      .from("locales")
      .update(patch)
      .eq("slug", localInfo?.slug || localSlug);
  };

  const handleDownloadQR = async (url, filename = "qr-menu.png") => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const totalInteracciones = stats?.totalInteracciones || 0;
  const topLikes = stats?.topLikes || [];
  const topVistas = stats?.topVistas || [];
  const topAgotados = stats?.topAgotados || [];
  const diaPico = stats?.diaPico || "—";
  const horaPico = stats?.horaPico || "—";

  // Porcentaje visual para el donut verde lima
  const donutPct = Math.min(100, Math.max(8, totalInteracciones > 0 ? Math.min(100, Math.round((totalInteracciones / 200) * 100)) : 12));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (donutPct / 100) * circumference;

  const navBubbles = [
    { id: "overview", label: "Resumen", icon: LayoutGrid },
    { id: "perfil", label: "Perfil y QR", icon: User },
    { id: "likes", label: "Favoritos", icon: Heart },
    { id: "vistas", label: "Vistas", icon: Eye },
    { id: "agotados", label: "Agotados", icon: AlertTriangle },
    { id: "horarios", label: "Horarios", icon: Clock },
  ];

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(
    window.location.origin
  )}`;

  const formattedDate = now.toLocaleDateString("es-CL", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  });
  const formattedTime = now.toLocaleTimeString("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <MotionConfig reducedMotion="user">
    <div className={`dashboard-root w-full min-h-screen font-sans flex p-3 md:p-4 gap-4 relative overflow-x-hidden ${darkMode ? "dashboard-dark bg-[#09090B] text-white" : "bg-[#EBECEE] text-[#111111]"}`}>
      {/* Barra de progreso superior 3px (CSS-only feel) */}
      {loadingStats && (
        <div className="fixed top-0 left-0 right-0 h-[3px] z-50 overflow-hidden bg-transparent">
          <div className="h-full bg-[#ccff00] animate-pulse w-full" />
        </div>
      )}

      {/* SIDEBAR FLOTANTE NEGRA CON BURBUJAS */}
      <aside className="hidden md:flex flex-col items-center gap-4 sticky top-5 h-[calc(100vh-2.5rem)] w-[74px] shrink-0">
        {/* Logo superior en círculo verde lima */}
        <button
          onClick={() => setActiveBubble("overview")}
          title="Linaje Studio"
          className="w-12 h-12 rounded-full bg-[#ccff00] flex items-center justify-center overflow-hidden shadow-md hover:scale-105 transition-transform"
        >
          <img
            src="/logo-linaje.svg"
            alt="Linaje Studio"
            className="h-9 w-9 rounded-xl object-contain"
          />
        </button>

        {/* Píldora negra con las 5+ burbujas */}
        <div className="bg-[#111111] rounded-full py-3 px-2 flex flex-col items-center gap-3 shadow-xl">
          {navBubbles.map((item) => {
            const Icon = item.icon;
            const active = activeBubble === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveBubble(item.id)}
                title={item.label}
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.04 }}
                className={`liquid-nav-button group relative isolate w-11 h-11 overflow-hidden rounded-full flex items-center justify-center transition-colors ${
                  active ? "text-[#111111] shadow-md" : "bg-[#242424] text-white/75"
                }`}
              >
                <span className={`absolute inset-0 rounded-full bg-[#ccff00] transition-transform duration-300 ease-out ${active ? "translate-y-0" : "translate-y-full group-hover:translate-y-0"}`} />
                <Icon className={`dashboard-lime-contrast relative z-10 transition-colors ${active ? "text-[#111111]" : "text-white/75 group-hover:text-[#111111]"}`} size={19} strokeWidth={2.2} />
              </motion.button>
            );
          })}
        </div>

        {/* Sello inferior */}
        <div className="mt-auto text-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 [writing-mode:vertical-rl] rotate-180">
            Linaje Studio
          </span>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <main className="flex-1 w-full min-w-0 flex flex-col gap-4">
        {/* HEADER SUPERIOR */}
        <header className={`dashboard-surface flex flex-wrap items-center justify-between gap-3 rounded-3xl border px-4 py-3 shadow-sm backdrop-blur-md ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}>
          <div className="flex items-center gap-3 flex-1 min-w-[220px]">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar plato o categoría..."
                className="dashboard-input w-full bg-[#F3F4F6] text-sm pl-9 pr-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-[#ccff00] transition"
              />
            </div>
            <div className={`dashboard-subtitle hidden sm:flex flex-col text-xs leading-tight ${darkMode ? "text-neutral-300" : "text-neutral-600"}`}>
              <span className="font-semibold text-[#111111]">
                  {localInfo?.nombre || localInfo?.name || "Mi Local"}
              </span>
              <span className="capitalize">
                {formattedDate} · {formattedTime}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-1.5 w-full flex-nowrap md:w-auto md:gap-2">
            {items.length === 0 && onSeedMenu && (
              <motion.button
                onClick={onSeedMenu}
                whileTap={{ scale: 0.92 }}
                whileHover={{ scale: 1.04 }}
                className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 bg-[#F3F4F6] hover:bg-neutral-200 text-[#111111] font-semibold text-xs px-4 py-2.5 rounded-full transition"
              >
                Cargar menú inicial
              </motion.button>
            )}
            <motion.button
              onClick={onNewItem}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.08 }}
              whileHover={{ scale: 1.04 }}
              className="dashboard-lime-contrast glow-border inline-flex items-center gap-1 whitespace-nowrap shrink-0 bg-[#ccff00] hover:bg-[#ccff00] text-[11px] px-2.5 py-1.5 md:text-xs md:px-4 md:py-2.5 text-[#111111] font-bold rounded-full transition shadow-sm"
            >
              <Plus size={15} /> Nuevo plato
            </motion.button>
            <motion.button
              type="button"
              onClick={() => setActiveBubble("perfil")}
              aria-label="Perfil y QR"
              title="Perfil y QR"
              whileTap={{ scale: 0.96 }}
              className="inline-flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#111111] transition hover:bg-neutral-200"
            >
              <QrCode size={15} />
            </motion.button>
            <motion.a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Ver carta"
              title="Ver carta"
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.08 }}
              whileHover={{ scale: 1.04 }}
              className="glow-border inline-flex items-center gap-1 whitespace-nowrap shrink-0 bg-[#111111] hover:bg-neutral-800 text-white font-semibold text-[11px] px-2.5 py-1.5 md:text-xs md:px-4 md:py-2.5 rounded-full transition"
            >
              <ExternalLink size={13} /> <span className="hidden md:inline">Ver carta</span>
            </motion.a>
            <motion.button
              type="button"
              role="switch"
              aria-checked={darkMode}
              aria-label={darkMode ? "Activar modo claro" : "Activar modo oscuro"}
              onClick={() => setDarkMode((value) => !value)}
              whileTap={{ scale: 0.92 }}
              className={`relative inline-flex h-6 w-11 md:h-8 md:w-14 shrink-0 items-center rounded-full p-1 transition-colors duration-300 ${darkMode ? "bg-[#ccff00]" : "bg-[#111111]"}`}
            >
              <motion.span
                layout
                transition={{ type: "spring", stiffness: 420, damping: 28 }}
                className={`flex h-4 w-4 md:h-6 md:w-6 items-center justify-center rounded-full shadow-sm ${darkMode ? "ml-auto bg-[#111111] text-[#ccff00]" : "bg-white text-[#111111]"}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {darkMode ? (
                    <motion.span key="moon" initial={{ rotate: 180, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -180, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                      <Moon size={16} className="size-3 md:size-4" />
                    </motion.span>
                  ) : (
                    <motion.span key="sun" initial={{ rotate: 180, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -180, opacity: 0 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
                      <Sun size={16} className="size-3 md:size-4" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.span>
            </motion.button>
            <button
              onClick={onLogout}
              className="inline-flex h-8 w-8 md:h-9 md:w-9 shrink-0 items-center justify-center rounded-full bg-[#F3F4F6] text-[#111111] transition hover:bg-neutral-200"
              title="Salir"
            >
              <LogOut size={14} />
            </button>
          </div>
        </header>

        {/* Navegación móvil (burbujas en fila) */}
        <div className="no-scrollbar flex md:hidden items-center gap-2 overflow-x-auto pb-1">
          {navBubbles.filter((item) => item.id !== "perfil").map((item) => {
            const Icon = item.icon;
            const active = activeBubble === item.id;
            return (
              <motion.button
                key={item.id}
                onClick={() => setActiveBubble(item.id)}
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.04 }}
                className={`liquid-nav-button group relative isolate inline-flex items-center gap-1.5 px-3.5 py-2 overflow-hidden rounded-full text-xs font-semibold shrink-0 transition-colors ${
                  active ? "text-[#111111] shadow-sm" : "bg-white border border-neutral-200 text-neutral-700"
                }`}
              >
                <span className={`absolute inset-0 rounded-full bg-[#ccff00] transition-transform duration-300 ease-out ${active ? "translate-y-0" : "translate-y-full group-hover:translate-y-0"}`} />
                <Icon className={`dashboard-lime-contrast relative z-10 transition-colors ${active ? "text-[#111111]" : "text-neutral-600 group-hover:text-[#111111]"}`} size={14} />
                <span className={`dashboard-lime-contrast relative z-10 transition-colors ${active ? "text-[#111111]" : "group-hover:text-[#111111]"}`}>{item.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* VISTAS DINÁMICAS */}
        <AnimatePresence mode="wait">
          {/* VISTA PERFIL Y QR ETERNO */}
          {activeBubble === "perfil" && (
            <motion.section
              key="perfil"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
                <div className={`dashboard-surface rounded-3xl p-6 shadow-sm flex flex-col gap-4 ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}>
                <h2 className="text-lg font-extrabold tracking-tight text-[#111111]">
                  Datos del local
                </h2>
                <label className="text-xs font-semibold text-neutral-500">
                  Nombre
                  <input
                    defaultValue={localInfo?.nombre || localInfo?.name || ""}
                    onBlur={(e) => saveLocalField({ nombre: e.target.value })}
                    className="dashboard-input mt-1 w-full bg-[#F3F4F6] text-[#111111] text-sm px-4 py-2.5 rounded-2xl outline-none focus:ring-2 focus:ring-[#ccff00]"
                  />
                </label>
                <label className="text-xs font-semibold text-neutral-500">
                  Dirección
                  <input
                    defaultValue={localInfo?.direccion || localInfo?.address || ""}
                    onBlur={(e) => saveLocalField({ direccion: e.target.value })}
                    className="dashboard-input mt-1 w-full bg-[#F3F4F6] text-[#111111] text-sm px-4 py-2.5 rounded-2xl outline-none focus:ring-2 focus:ring-[#ccff00]"
                  />
                </label>
                <label className="text-xs font-semibold text-neutral-500">
                  Color principal del menú
                  <div className="mt-1 flex items-center gap-3">
                    <input
                      type="color"
                      defaultValue={localInfo?.accent || localInfo?.primary_color || "#f4a602"}
                      onBlur={(e) =>
                        saveLocalField({ accent: e.target.value })
                      }
                      className="w-10 h-10 rounded-xl cursor-pointer border-0"
                    />
                    <span className="text-sm font-mono bg-[#F3F4F6] px-3 py-2 rounded-xl">
                      {localInfo?.accent || localInfo?.primary_color || "#f4a602"}
                    </span>
                  </div>
                </label>
              </div>

              <div className={`dashboard-surface rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center gap-4 text-center ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}>
                <div className="inline-flex items-center gap-2 font-extrabold text-lg">
                  <QrCode size={20} /> QR Eterno
                </div>
                <img
                  src={qrUrl}
                  alt="QR del menú"
                  className="w-44 h-44 rounded-2xl border border-neutral-100 p-2 bg-white shadow-sm"
                />
                <button
                  onClick={() => handleDownloadQR(qrUrl, "qr-linaje.png")}
                  className="inline-flex items-center gap-2 bg-[#ccff00] hover:bg-[#ccff00] text-[#111111] font-bold text-xs px-5 py-2.5 rounded-full transition"
                >
                  <Download size={15} /> Descargar QR (PNG)
                </button>
              </div>
            </motion.section>
          )}

          {/* VISTA OVERVIEW: BENTO GRID (GRÁFICOS 1, 2, 3, 4) + LISTA RÁPIDA */}
          {activeBubble === "overview" && (
            <motion.div
              key={activeBubble}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-4"
            >
              {/* BENTO GRID DE GRÁFICOS */}
              <div className="relative hidden md:block">
                {!isPro && (
                  <div className="absolute inset-0 z-20 rounded-3xl bg-white/75 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 border border-white">
                    <div className="w-12 h-12 rounded-full bg-[#111111] text-[#ccff00] flex items-center justify-center mb-3">
                      <Lock size={20} />
                    </div>
                    <h3 className="text-lg font-extrabold text-[#111111]">
                      Estadísticas Inteligentes · Plan Pro
                    </h3>
                    <p className="text-xs text-neutral-600 max-w-md mt-1">
                      Activa el Plan Pro para ver tus platos favoritos, los más
                      vistos, alertas de agotados y horarios pico en tiempo real.
                    </p>
                  </div>
                )}

                {loadingStats ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="h-[260px] rounded-3xl bg-neutral-200 animate-pulse" />
                    <div className="flex flex-col gap-4">
                      <div className="h-[122px] rounded-3xl bg-neutral-200 animate-pulse" />
                      <div className="h-[122px] rounded-3xl bg-neutral-200 animate-pulse" />
                    </div>
                    <div className="h-[260px] rounded-3xl bg-neutral-200 animate-pulse" />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {/* GRÁFICO 1: Actividad mensual (Donut verde lima) */}
                    <motion.div
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0 }}
                      className={`dashboard-surface rounded-3xl p-6 shadow-sm flex flex-col justify-between min-h-[260px] ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                            Actividad
                          </p>
                          <h2 className="text-xl font-extrabold tracking-tight text-[#111111]">
                            Últimos 30 días
                          </h2>
                        </div>
                        <span className="text-[11px] font-bold bg-[#ccff00]/25 text-[#111111] px-2.5 py-1 rounded-full">
                          Pro
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4 mt-4">
                        <div className="flex flex-col gap-2 text-xs">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-neutral-600">Favoritos</span>
                            <AnimatedNumber className="font-bold text-[#111111]" delay={0.05} value={topLikes.reduce((a, b) => a + b.total, 0)} />
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-neutral-600">Vistas</span>
                            <AnimatedNumber className="font-bold text-[#111111]" delay={0.12} value={topVistas.reduce((a, b) => a + b.total, 0)} />
                          </div>
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-neutral-600">Agotados</span>
                            <AnimatedNumber className="font-bold text-[#111111]" delay={0.19} value={topAgotados.reduce((a, b) => a + b.total, 0)} />
                          </div>
                        </div>

                        <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
                          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 130 130">
                            <motion.circle
                              cx="65"
                              cy="65"
                              r={radius}
                              fill="none"
                              stroke="#E5E7EB"
                              strokeWidth="12"
                            />
                            <circle
                              cx="65"
                              cy="65"
                              r={radius}
                              fill="none"
                              stroke={LIME}
                              strokeWidth="12"
                              strokeLinecap="round"
                              strokeDasharray={circumference}
                              initial={{ strokeDashoffset: circumference }}
                              animate={{ strokeDashoffset }}
                              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <AnimatedNumber className="text-2xl font-black tracking-tight text-[#111111]" delay={0.26} value={totalInteracciones} />
                            <span className="text-[10px] text-neutral-600 font-semibold">
                              eventos
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* GRÁFICOS 2 y 3 (CENTRO APILADOS) */}
                      <div className="flex flex-col gap-4">
                      {/* GRÁFICO 2: Top Favoritos */}
                      <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
                        className={`dashboard-surface rounded-3xl p-5 shadow-sm flex-1 ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-extrabold text-[#111111] flex items-center gap-1.5">
                            <Heart size={15} className="text-red-500" /> Top Favoritos
                          </h3>
                          <span className="text-[10px] font-semibold text-neutral-600">
                            Likes
                          </span>
                        </div>
                        {topLikes.length === 0 ? (
                          <p className="text-xs text-neutral-600">
                            Sin registros aún este mes.
                          </p>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {topLikes.slice(0, 3).map((r) => {
                              const name =
                                itemsById[r.plato_id]?.name_es ||
                                `Plato #${r.plato_id}`;
                              const pct = Math.max(
                                15,
                                Math.round((r.total / topLikes[0].total) * 100)
                              );
                              return (
                                <div key={r.plato_id} className="text-xs">
                                  <div className="flex justify-between mb-0.5">
                                    <span className="font-semibold truncate pr-2 text-[#111111]">
                                      {name}
                                    </span>
                                    <span className="font-bold text-[#111111]">{r.total}</span>
                                  </div>
                                  <div className="h-1.5 w-full bg-[#F3F4F6] rounded-full overflow-hidden">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{ width: `${pct}%` }}
                                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                                      className="h-full bg-[#ccff00] rounded-full"
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </motion.div>

                      {/* GRÁFICO 3: Alertas de Stock (Agotados) */}
                      <motion.div
                        initial={{ opacity: 0, y: 24, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
                        className={`dashboard-surface rounded-3xl p-5 shadow-sm flex-1 ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="text-sm font-extrabold text-[#111111] flex items-center gap-1.5">
                            <AlertTriangle size={15} className="text-amber-500" />{" "}
                            Alertas de Stock
                          </h3>
                          <span className="text-[10px] font-semibold text-neutral-600">
                            Agotados
                          </span>
                        </div>
                        {topAgotados.length === 0 ? (
                          <p className="text-xs text-neutral-600">
                            Sin platos agotados registrados.
                          </p>
                        ) : (
                          <div className="flex flex-col gap-1.5">
                            {topAgotados.slice(0, 3).map((r, index) => {
                              const pct = Math.max(4, Math.round((r.total / (topAgotados[0]?.total || 1)) * 100));
                              return <motion.div
                                key={r.plato_id}
                                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
                                className="flex flex-col gap-2 text-xs bg-[#F3F4F6] px-3 py-2 rounded-xl"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-semibold truncate pr-2 text-[#111111]">
                                    {itemsById[r.plato_id]?.name_es || `Plato #${r.plato_id}`}
                                  </span>
                                  <span className="font-bold bg-[#111111] text-[#ccff00] px-2 py-0.5 rounded-full text-[10px]">
                                    {r.total}x
                                  </span>
                                </div>
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
                                    className="h-full rounded-full bg-[#ccff00]"
                                  />
                                </div>
                              </motion.div>;
                            })}
                          </div>
                        )}
                      </motion.div>
                    </div>

                    {/* GRÁFICO 4: Horarios Pico y Más Vistos */}
                    <motion.div
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
                      className={`dashboard-surface rounded-3xl p-6 shadow-sm flex flex-col justify-between min-h-[260px] ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}
                    >
                      <div>
                        <p className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                          Tráfico
                        </p>
                        <h2 className="text-xl font-extrabold tracking-tight text-[#111111]">
                          Hora y Día Pico
                        </h2>
                      </div>

                      <div className="grid grid-cols-2 gap-3 my-4">
                        <div className="bg-[#111111] text-white rounded-2xl p-4">
                          <span className="text-[10px] text-white/80 uppercase font-semibold">
                            Día pico
                          </span>
                          <p className="text-lg font-black text-[#ccff00] mt-1">
                            {diaPico}
                          </p>
                        </div>
                        <div className="bg-[#ccff00] text-[#111111] rounded-2xl p-4">
                          <span className="text-[10px] text-black/75 uppercase font-semibold">
                            Hora pico
                          </span>
                          <p className="text-lg font-black mt-1">{horaPico}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold text-neutral-600 mb-2 flex items-center gap-1">
                          <Eye size={13} /> Más vistos
                        </p>
                        {topVistas.length === 0 ? (
                          <p className="text-xs text-neutral-600">
                            Sin vistas registradas aún.
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {topVistas.slice(0, 3).map((r) => (
                              <span
                                key={r.plato_id}
                                className="text-[11px] font-semibold bg-[#F3F4F6] px-2.5 py-1 rounded-full"
                              >
                                {itemsById[r.plato_id]?.name_es ||
                                  `Plato #${r.plato_id}`}{" "}
                                <b>({r.total})</b>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </div>
                )}
              </div>

              {/* EDICIÓN RÁPIDA DE PLATOS (Estilo Recent Timesheets) */}
              <section className={`dashboard-surface rounded-3xl border p-5 shadow-sm ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-base font-extrabold tracking-tight text-[#111111]">
                      Edición rápida ({filteredItems.length})
                    </h2>
                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
                      {categories.map((cat) => (
                        <motion.button
                          key={cat}
                          onClick={() => setSelectedCat(cat)}
                          whileTap={{ scale: 0.92 }}
                          whileHover={{ scale: 1.04 }}
                          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            selectedCat === cat
                              ? "bg-[#111111] text-white"
                              : "bg-[#F3F4F6] text-neutral-600 hover:bg-neutral-200"
                          }`}
                        >
                          {cat}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="no-scrollbar flex max-h-[380px] flex-col divide-y divide-neutral-100 overflow-y-auto pr-1">
                  {filteredItems.map((item, index) => (
                    <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }} className="flex items-center justify-between gap-3 rounded-2xl px-2 py-2.5 transition hover:bg-[#F9FAFB]">
                      <div className="flex min-w-0 items-center gap-3">
                        {item.image || item.img ? (
                          <img src={item.image || item.img} alt={item.name_es} className="h-10 w-10 shrink-0 rounded-full bg-neutral-100 object-cover" />
                        ) : (
                          <div className="h-10 w-10 shrink-0 rounded-full bg-[#F3F4F6]" />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#111111]">{item.name_es}</p>
                          <p className="text-[11px] text-neutral-500">
                            ${Number(item.price || 0).toLocaleString("es-CL")} · {item.cat}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <motion.button
                          onClick={() => toggleAvailable(item)}
                          whileTap={{ scale: 0.92 }}
                          whileHover={{ scale: 1.04 }}
                          className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                            item.available ? "bg-[#ccff00]/30 text-[#111111]" : "bg-[#111111] text-white"
                          }`}
                        >
                          {item.available ? "Disponible" : "Agotado"}
                        </motion.button>
                        <button onClick={() => onEditItem?.(item)} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] text-neutral-700 hover:bg-neutral-200" title="Editar">
                          <Pencil size={14} />
                        </button>
                        <button onClick={() => deleteItem(item.id)} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] text-neutral-500 hover:bg-red-100 hover:text-red-600" title="Eliminar">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}

          {activeBubble === "likes" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col gap-4">
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl bg-[#111111] p-5 text-white shadow-sm md:p-7"
              >
                <p className="text-sm font-semibold text-neutral-300">Favoritos · últimos 30 días</p>
                <AnimatedNumber className="mt-1 text-4xl font-black tabular-nums text-[#ccff00]" value={topLikes.reduce((sum, row) => sum + row.total, 0)} />
                <p className="mt-1 text-xs text-neutral-300">Likes registrados en el ranking</p>
              </motion.div>
              <RankingDetail
                title="Favoritos (❤️ Likes)"
                subtitle="Ranking de platos con más likes del último mes"
                icon={Heart}
                rows={topLikes}
                itemsById={itemsById}
                emptyText="Aún no hay likes registrados en este período."
                darkMode={darkMode}
              />
            </motion.div>
          )}

          {activeBubble === "vistas" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col gap-4">
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl bg-[#111111] p-5 text-white shadow-sm md:p-7"
              >
                <p className="text-sm font-semibold text-neutral-300">Vistas · últimos 30 días</p>
                <AnimatedNumber className="mt-1 text-4xl font-black tabular-nums text-[#ccff00]" value={topVistas.reduce((sum, row) => sum + row.total, 0)} />
                <p className="mt-1 text-xs text-neutral-300">Vistas registradas en el ranking</p>
              </motion.div>
              <RankingDetail
                title="Platos más vistos (👁️)"
                subtitle="Ranking de platos abiertos con mayor frecuencia"
                icon={Eye}
                rows={topVistas}
                itemsById={itemsById}
                emptyText="Aún no hay vistas registradas en este período."
                darkMode={darkMode}
              />
            </motion.div>
          )}

          {activeBubble === "agotados" && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col gap-4">
              <motion.div
                initial={{ opacity: 0, y: 24, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="rounded-3xl bg-[#111111] p-5 text-white shadow-sm md:p-7"
              >
                <p className="text-sm font-semibold text-neutral-300">Alertas de stock · últimos 30 días</p>
                <AnimatedNumber className="mt-1 text-4xl font-black tabular-nums text-[#ccff00]" value={topAgotados.reduce((sum, row) => sum + row.total, 0)} />
                <p className="mt-1 text-xs text-neutral-300">Veces que se agotaron platos en el ranking</p>
              </motion.div>
              <RankingDetail
                title="Alertas de Stock (⚠️)"
                subtitle="Frecuencia de agotados y disponibilidad actual"
                icon={AlertTriangle}
                rows={topAgotados}
                itemsById={itemsById}
                emptyText="Aún no hay platos agotados registrados en este período."
                onMarkAvailable={(item) => toggleAvailable(item)}
                darkMode={darkMode}
              />
            </motion.div>
          )}

          {activeBubble === "horarios" && (
            <motion.section
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className={`dashboard-surface rounded-3xl border p-5 shadow-sm md:p-8 ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}
            >
              <p className="text-xs font-bold uppercase tracking-widest text-neutral-600">Tráfico</p>
              <h1 className="mt-1 text-2xl font-black text-[#111111] md:text-3xl">
                Hora y Día Pico
              </h1>
              <p className="mt-2 text-sm text-neutral-600">Actividad registrada durante los últimos 30 días</p>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: "Día pico", value: diaPico, icon: Clock },
                  { label: "Hora pico", value: horaPico, icon: Clock },
                  { label: "Total de interacciones", value: totalInteracciones, icon: Eye },
                ].map((kpi, index) => {
                  const Icon = kpi.icon;
                  return (
                    <motion.div
                      key={kpi.label}
                      initial={{ opacity: 0, y: 24, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1], delay: index * 0.06 }}
                      className={`dashboard-surface rounded-3xl p-5 md:p-7 ${darkMode ? "bg-[#141416] border-neutral-800" : "bg-white border-neutral-200/80"}`}
                    >
                      <Icon className="mb-5 text-[#111111]" size={22} />
                      <p className="text-sm font-semibold text-neutral-600">{kpi.label}</p>
                      <AnimatedNumber className="mt-2 text-3xl font-black tabular-nums text-[#111111] md:text-4xl" delay={index * 0.08 + 0.1} value={kpi.value} />
                    </motion.div>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
    </MotionConfig>
  );
}
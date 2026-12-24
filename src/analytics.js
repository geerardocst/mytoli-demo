import { supabase } from './supabaseClient'; // <-- Asegúrate de que este nombre coincida con tu archivo de Supabase

const eventQueue = [];
const EVENT_QUEUE_STORAGE_KEY = 'mytoli_event_queue_v1';
const seenImpressions = new Set();
const impressionTargets = new Map();
let flushTimer = null;
let flushInProgress = false;
let productObserver = null;

try {
  const pendingEvents = JSON.parse(localStorage.getItem(EVENT_QUEUE_STORAGE_KEY) || '[]');
  if (Array.isArray(pendingEvents)) eventQueue.push(...pendingEvents.filter((event) => event?.local_slug && event?.tipo));
} catch {
  // La cola en memoria sigue funcionando aunque el storage esté bloqueado o corrupto.
}

function persistEventQueue() {
  try {
    localStorage.setItem(EVENT_QUEUE_STORAGE_KEY, JSON.stringify(eventQueue));
  } catch {
    // Los inserts continúan; solo se pierde el reintento durable si storage está bloqueado.
  }
}

const isAdminSession = () => {
  try {
    return localStorage.getItem('es_admin_linaje') === 'true';
  } catch {
    return false;
  }
};

function impressionKey(localSlug, platoId) {
  return `mytoli_product_impression_${localSlug}_${platoId}`;
}

function hasSeenImpression(localSlug, platoId) {
  const key = `${localSlug}:${platoId}`;
  if (seenImpressions.has(key)) return true;
  try {
    if (sessionStorage.getItem(impressionKey(localSlug, platoId)) === '1') {
      seenImpressions.add(key);
      return true;
    }
  } catch {
    // El Set en memoria sigue deduplicando mientras la página permanezca abierta.
  }
  return false;
}

function markImpressionSeen(localSlug, platoId) {
  seenImpressions.add(`${localSlug}:${platoId}`);
  try {
    sessionStorage.setItem(impressionKey(localSlug, platoId), '1');
  } catch {
    // La deduplicación de la sesión actual sigue activa en memoria.
  }
}

function ensureProductObserver() {
  if (productObserver || typeof IntersectionObserver === 'undefined') return productObserver;
  productObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const target = impressionTargets.get(entry.target);
      if (!target) return;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        if (target.timer) return;
        target.timer = setTimeout(() => {
          const current = impressionTargets.get(entry.target);
          if (!current || current.ratio < 0.5 || hasSeenImpression(current.localSlug, current.platoId)) return;
          markImpressionSeen(current.localSlug, current.platoId);
          void registrarEvento(current.localSlug, current.platoId, 'product_impression');
          productObserver?.unobserve(entry.target);
          impressionTargets.delete(entry.target);
        }, 1000);
      } else {
        target.ratio = entry.intersectionRatio;
        clearTimeout(target.timer);
        target.timer = null;
      }
      target.ratio = entry.intersectionRatio;
    });
  }, { threshold: [0, 0.5, 1] });
  return productObserver;
}

/** Observa una card; devuelve cleanup para usarlo como callback-ref de React. */
export function observarImpresionProducto(element, localSlug, platoId) {
  if (!element || !localSlug || platoId == null || isAdminSession() || hasSeenImpression(localSlug, platoId)) return () => {};
  const observer = ensureProductObserver();
  if (!observer) return () => {};
  impressionTargets.set(element, { localSlug, platoId, ratio: 0, timer: null });
  observer.observe(element);
  return () => {
    const target = impressionTargets.get(element);
    if (target) clearTimeout(target.timer);
    impressionTargets.delete(element);
    observer.unobserve(element);
  };
}

async function flushDirect() {
  if (flushInProgress || eventQueue.length === 0 || isAdminSession()) return;
  flushInProgress = true;
  const batch = eventQueue.slice(0, 100);
  try {
    const { error } = await supabase.from('eventos_menu').insert(batch);
    if (error) {
      console.warn('No se pudo enviar el lote de eventos:', error);
    } else {
      eventQueue.splice(0, batch.length);
      persistEventQueue();
    }
  } catch (error) {
    console.warn('No se pudo enviar el lote de eventos:', error);
  } finally {
    flushInProgress = false;
    if (eventQueue.length > 0) scheduleFlush();
  }
}

function flushWithBeacon() {
  if (typeof navigator === 'undefined' || !navigator.sendBeacon || eventQueue.length === 0 || flushInProgress || isAdminSession()) return false;
  const endpoint = import.meta.env.VITE_ANALYTICS_BEACON_URL;
  if (!endpoint) return false;
  const batch = eventQueue.slice(0, 100);
  try {
    const payload = new Blob([JSON.stringify({ events: batch })], { type: 'application/json' });
    if (!navigator.sendBeacon(endpoint, payload)) return false;
    eventQueue.splice(0, batch.length);
    persistEventQueue();
    return true;
  } catch {
    return false;
  }
}

function scheduleFlush() {
  if (flushTimer || eventQueue.length === 0) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    void flushDirect();
  }, 5000);
}

function flushPendingEvents() {
  if (flushWithBeacon()) return;
  void flushDirect();
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPendingEvents);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingEvents();
  });
}

if (eventQueue.length > 0) scheduleFlush();

/**
 * 1. Registra cualquier evento en silencio (vista, like, agotado)
 */
export async function registrarEvento(localSlug, platoId, tipo, details = {}) {
  if (isAdminSession()) return false;
  if (!localSlug || !tipo || (platoId == null && !['sesion', 'menu_feedback'].includes(tipo))) return false;

  eventQueue.push({
    local_slug: localSlug,
    plato_id: platoId ?? null,
    tipo,
    ...(Number.isInteger(details.score) ? { score: details.score } : {}),
  });
  persistEventQueue();
  if (eventQueue.length >= 100) void flushDirect();
  else scheduleFlush();
  return true;
}

/** Registra una sesión por local como máximo una vez cada diez minutos. */
export async function registrarSesion(localSlug) {
  if (!localSlug) return false;

  const clave = `mytoli_last_session_${localSlug}`;
  const ventanaSesion = 10 * 60 * 1000;

  try {
    if (localStorage.getItem('es_admin_linaje') === 'true') return false;

    const ahora = Date.now();
    const ultimaSesion = Number(localStorage.getItem(clave));
    const vencida = !Number.isFinite(ultimaSesion)
      || ultimaSesion <= 0
      || ultimaSesion > ahora
      || ahora - ultimaSesion >= ventanaSesion;

    if (!vencida) return false;

    // Guardar primero evita duplicados si el efecto se ejecuta dos veces.
    localStorage.setItem(clave, String(ahora));
    await registrarEvento(localSlug, null, 'sesion');
    return true;
  } catch (error) {
    console.warn('No se pudo registrar la sesión:', error);
    return false;
  }
}

/**
 * 2. Evita que el mismo celular dé 100 likes al mismo plato en el mismo día
 */
export function yaDioLikeHoy(platoId) {
  const hoy = new Date().toISOString().split('T')[0]; // ej. 2026-12-23
  const clave = `like_${platoId}_${hoy}`;
  return localStorage.getItem(clave) === '1';
}

export function marcarLikeLocal(platoId) {
  const hoy = new Date().toISOString().split('T')[0];
  const clave = `like_${platoId}_${hoy}`;
  localStorage.setItem(clave, '1');
}

export function quitarLikeLocal(platoId) {
  const hoy = new Date().toISOString().split('T')[0];
  const clave = `like_${platoId}_${hoy}`;
  localStorage.removeItem(clave);
}

/**
 * 3. Trae los conteos de likes por plato y los IDs del Top 3 (para ponerles la ⭐)
 */
export async function obtenerResumenLikes(localSlug) {
  const hace30Dias = new Date();
  hace30Dias.setDate(hace30Dias.getDate() - 30);

  const { data, error } = await supabase
    .from('eventos_menu')
    .select('plato_id, tipo')
    .eq('local_slug', localSlug)
    .in('tipo', ['like', 'unlike'])
    .gte('created_at', hace30Dias.toISOString());

  if (error || !data) return { conteo: {}, top3Ids: [] };

  // Contar cuántos likes tiene cada plato
  const conteo = {};
  data.forEach((row) => {
    const delta = row.tipo === 'unlike' ? -1 : 1;
    conteo[row.plato_id] = (conteo[row.plato_id] || 0) + delta;
  });

  // Aplicar el mínimo después de sumar, sin depender del orden de respuesta.
  Object.keys(conteo).forEach((id) => {
    conteo[id] = Math.max(0, conteo[id]);
    if (conteo[id] === 0) delete conteo[id];
  });

  const top3Ids = Object.entries(conteo)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => Number(id));

  return { conteo, top3Ids };
}

/**
 * Resume las interacciones del local durante los últimos 30 días.
 */
export async function obtenerEstadisticasMes(localSlug) {
  const resumenVacio = {
    topLikes: [],
    topVistas: [],
    topAgotados: [],
    totalLikes: 0,
    totalVistas: 0,
    totalAgotados: 0,
    totalInteracciones: 0,
    diaPico: "—",
    horaPico: "—",
    porDiaSemana: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"].map((dia) => ({ dia, total: 0 })),
  };

  if (!localSlug) return resumenVacio;

  const hace30Dias = new Date();
  hace30Dias.setDate(hace30Dias.getDate() - 30);

  const data = [];
  const pageSize = 1000;
  for (let desde = 0; ; desde += pageSize) {
    const { data: pagina, error } = await supabase
      .from("eventos_menu")
      .select("plato_id, tipo, created_at")
      .eq("local_slug", localSlug)
      .gte("created_at", hace30Dias.toISOString())
      .range(desde, desde + pageSize - 1);

    if (error || !pagina) return resumenVacio;
    data.push(...pagina);
    if (pagina.length < pageSize) break;
  }

  const conteos = {
    like: new Map(),
    vista: new Map(),
    agotado: new Map(),
  };
  const conteosDia = new Map();
  const conteosHora = new Map();
  const diasSemana = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
  const conteosSemana = new Map(diasSemana.map((dia) => [dia, 0]));

  const diaFormatter = new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    timeZone: "America/Santiago",
  });
  const diasSemanaLower = diasSemana.map((dia) => dia.toLocaleLowerCase("es-CL"));
  const horaFormatter = new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Santiago",
  });

  data.forEach((evento) => {
    if (evento.tipo === 'like' || evento.tipo === 'unlike') {
      const actual = conteos.like.get(evento.plato_id) || 0;
      conteos.like.set(evento.plato_id, actual + (evento.tipo === 'like' ? 1 : -1));
    } else if (conteos[evento.tipo]) {
      const tipoConteo = conteos[evento.tipo];
      tipoConteo.set(
        evento.plato_id,
        (tipoConteo.get(evento.plato_id) || 0) + 1
      );
    }

    const fechaEvento = new Date(evento.created_at);
    if (Number.isNaN(fechaEvento.getTime())) return;

    const dia = diaFormatter.format(fechaEvento);
    const hora = horaFormatter.format(fechaEvento);
    conteosDia.set(dia, (conteosDia.get(dia) || 0) + 1);
    conteosHora.set(hora, (conteosHora.get(hora) || 0) + 1);
    const nombreDiaSemana = dia.toLocaleLowerCase("es-CL");
    const indiceDiaSemana = diasSemanaLower.indexOf(nombreDiaSemana);
    if (indiceDiaSemana >= 0) {
      const nombreDiaSemanaCapitalizado = diasSemana[indiceDiaSemana];
      conteosSemana.set(nombreDiaSemanaCapitalizado, conteosSemana.get(nombreDiaSemanaCapitalizado) + 1);
    }
  });

  const obtenerTop = (conteo) =>
    Array.from(conteo, ([plato_id, total]) => ({ plato_id, total }))
      .sort((a, b) => b.total - a.total);

  const likesNetos = new Map(
    Array.from(conteos.like, ([platoId, total]) => [platoId, Math.max(0, total)])
      .filter(([, total]) => total > 0)
  );

  const obtenerPico = (conteo) =>
    Array.from(conteo).sort((a, b) => b[1] - a[1])[0]?.[0];

  const diaPico = obtenerPico(conteosDia);
  const horaPico = obtenerPico(conteosHora);
  const porDiaSemana = diasSemana.map((dia) => ({ dia, total: conteosSemana.get(dia) }));
  const diaPicoSemana = porDiaSemana.reduce((pico, dia) => dia.total > pico.total ? dia : pico, porDiaSemana[0]);

  return {
    topLikes: obtenerTop(likesNetos),
    topVistas: obtenerTop(conteos.vista),
    topAgotados: obtenerTop(conteos.agotado),
    totalLikes: Array.from(likesNetos.values()).reduce((total, cantidad) => total + cantidad, 0),
    totalVistas: Array.from(conteos.vista.values()).reduce((total, cantidad) => total + cantidad, 0),
    totalAgotados: Array.from(conteos.agotado.values()).reduce((total, cantidad) => total + cantidad, 0),
    totalInteracciones: data.length,
    diaPico: diaPico ? `${diaPico.charAt(0).toLocaleUpperCase("es-CL")}${diaPico.slice(1)}` : "—",
    diaPicoSemana: diaPicoSemana.total > 0 ? diaPicoSemana.dia : "—",
    horaPico: horaPico ? `${horaPico}:00 hrs` : "—",
    porDiaSemana,
  };
}

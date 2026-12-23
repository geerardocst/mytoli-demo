import { supabase } from './supabaseClient'; // <-- Asegúrate de que este nombre coincida con tu archivo de Supabase

/**
 * 1. Registra cualquier evento en silencio (vista, like, agotado)
 */
export async function registrarEvento(localSlug, platoId, tipo) {
  if (!localSlug || !platoId || !tipo) return;

  try {
    await supabase.from('eventos_menu').insert([
      {
        local_slug: localSlug,
        plato_id: platoId,
        tipo: tipo, // 'vista' | 'like' | 'agotado'
      },
    ]);
  } catch (error) {
    // Lo manejamos en silencio para nunca trabar la experiencia del cliente
    console.warn('No se pudo registrar el evento:', error);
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

/**
 * 3. Trae los conteos de likes por plato y los IDs del Top 3 (para ponerles la ⭐)
 */
export async function obtenerResumenLikes(localSlug) {
  const hace30Dias = new Date();
  hace30Dias.setDate(hace30Dias.getDate() - 30);

  const { data, error } = await supabase
    .from('eventos_menu')
    .select('plato_id')
    .eq('local_slug', localSlug)
    .eq('tipo', 'like')
    .gte('created_at', hace30Dias.toISOString());

  if (error || !data) return { conteo: {}, top3Ids: [] };

  // Contar cuántos likes tiene cada plato
  const conteo = {};
  data.forEach((row) => {
    conteo[row.plato_id] = (conteo[row.plato_id] || 0) + 1;
  });

  // Ordenar de mayor a menor y sacar los 3 primeros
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
    totalInteracciones: 0,
    diaPico: "—",
    horaPico: "—",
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

  const diaFormatter = new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    timeZone: "America/Santiago",
  });
  const horaFormatter = new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    hourCycle: "h23",
    timeZone: "America/Santiago",
  });

  data.forEach((evento) => {
    const tipoConteo = conteos[evento.tipo];
    if (tipoConteo) {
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
  });

  const obtenerTop = (conteo) =>
    Array.from(conteo, ([plato_id, total]) => ({ plato_id, total }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

  const obtenerPico = (conteo) =>
    Array.from(conteo).sort((a, b) => b[1] - a[1])[0]?.[0];

  const diaPico = obtenerPico(conteosDia);
  const horaPico = obtenerPico(conteosHora);

  return {
    topLikes: obtenerTop(conteos.like),
    topVistas: obtenerTop(conteos.vista),
    topAgotados: obtenerTop(conteos.agotado),
    totalInteracciones: data.length,
    diaPico: diaPico
      ? `${diaPico.charAt(0).toLocaleUpperCase("es-CL")}${diaPico.slice(1)}`
      : "—",
    horaPico: horaPico ? `${horaPico}:00 hrs` : "—",
  };
}

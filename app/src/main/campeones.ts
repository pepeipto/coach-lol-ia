import { idiomaActual, localeActual } from '../shared/i18n';
import { mismoCampeon } from '../shared/campeones';
import { MODO_POR_DEFECTO, MODOS_JUEGO, ROLES, tieneRoles, type ModoJuego, type Rol } from '@coach/shared';
import type { AumentoLista, CampeonDDragon, RespuestaAumentos, RespuestaBuildDe, RespuestaCampeones, RespuestaConsejosEnfrentamiento, RespuestaCounters, RespuestaFichaCampeon, RespuestaSinergias } from '../shared/tiposApp';
import { countersVista, indiceCampeones, sinergiasVista } from './builds/counters';
import type { crearClienteBuilds } from './builds/clienteBuilds';
import { recursosDe } from './builds/recursos';
import { AUMENTOS_CAOS, tierList } from './consejos/aumentosCaos';
import type { Aumentos } from './datos/aumentos';
import type { DatosEstaticos } from './datos/estaticos';
import { registrar } from './log';

type ClienteBuilds = Pick<ReturnType<typeof crearClienteBuilds>, 'obtenerCampeones' | 'obtenerBuild' | 'obtenerRoles'> &
  Partial<Pick<ReturnType<typeof crearClienteBuilds>, 'obtenerCounters' | 'obtenerSinergias' | 'obtenerFicha' | 'obtenerConsejosEnfrentamiento'>>;

/** Ids de Data Dragon: letras y números (p. ej. «MonkeyKing», «KSante»). */
const REGEX_ID_CAMPEON = /^[A-Za-z0-9]{1,40}$/;

/** Filtro de 'coach:campeones': ausente o un objeto con, como mucho, un modo conocido. Null si no es válido. */
function validarFiltro(filtro: unknown): ModoJuego | null {
  if (filtro === undefined) return MODO_POR_DEFECTO;
  if (typeof filtro !== 'object' || filtro === null || Array.isArray(filtro)) return null;
  const { modo } = filtro as { modo?: unknown };
  if (modo === undefined) return MODO_POR_DEFECTO;
  return MODOS_JUEGO.includes(modo as ModoJuego) ? (modo as ModoJuego) : null;
}

/** Modo de 'coach:build-de': ausente (clasificatoria) o uno conocido. Null si no es válido. */
function validarModo(modo: unknown): ModoJuego | null {
  if (modo === undefined || modo === null) return MODO_POR_DEFECTO;
  return MODOS_JUEGO.includes(modo as ModoJuego) ? (modo as ModoJuego) : null;
}

function listaDDragon(datos: DatosEstaticos): CampeonDDragon[] {
  return [...datos.campeones.entries()]
    .map(([key, c]) => ({ id: c.id, nombre: c.nombre, key }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, localeActual()));
}

/**
 * IPC del apartado «Campeones»: solo para la ventana principal y con los argumentos validados en main.
 * - 'coach:campeones' (filtro?): todos los campeones de Data Dragon y la lista con tiers del servidor.
 * - 'coach:build-de' (campeon, rol, modo?): la build de cualquier campeón y rol (o solo campeón fuera de
 *   clasificatoria, con rol null), con sus nombres e iconos.
 * - 'coach:aumentos' (campeon?): aumentos de ARAM: Caos con su nombre; con un campeón, su encaje (tier) con él.
 * - 'coach:counters' (campeon, rol): 3.9, enfrentamientos de línea del campeón en ese rol (clasificatoria).
 * - 'coach:sinergias' (campeon, rol): 3.9.1, mejores compañeros de equipo del campeón en ese rol (clasificatoria).
 * - 'coach:ficha-campeon' (campeon): ficha del campeón (claves, fortalezas, debilidades, parecidos y daño) en el
 *   idioma de la app.
 * - 'coach:consejos-enfrentamiento' (campeon, rival, rol): consejos y combos del cruce («Claves del cruce») en el
 *   idioma de la app.
 */
export function registrarIpcCampeones(
  ipc: { handle(canal: string, manejador: (e: { sender: unknown }, ...args: unknown[]) => unknown): void },
  o: {
    esPrincipal: (sender: unknown) => boolean;
    cargarDatos: () => Promise<DatosEstaticos>;
    /** Cliente de builds con la URL del servidor vigente. */
    builds: () => ClienteBuilds;
    /** Nombres e iconos de los aumentos (ARAM: Caos y Arena). */
    cargarAumentos?: () => Promise<Aumentos>;
  },
): void {
  async function datos(): Promise<DatosEstaticos | null> {
    try {
      return await o.cargarDatos();
    } catch (e) {
      registrar('error', `Campeones: no se pudieron cargar los datos de Data Dragon: ${String(e)}`);
      return null;
    }
  }

  ipc.handle('coach:campeones', async (e, filtro): Promise<RespuestaCampeones> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    const modo = validarFiltro(filtro);
    if (!modo) throw new Error('Filtro no válido');
    const d = await datos();
    if (!d) return { ok: false, error: 'datos' };
    const resultado = await o.builds().obtenerCampeones(modo);
    return { ok: true, modo, version: d.version, campeones: listaDDragon(d), resultado };
  });

  // Página «Aumentos»: el listado completo de ARAM: Caos; con un campeón, el tier de encaje con él (nunca victorias).
  ipc.handle('coach:aumentos', async (e, campeon): Promise<RespuestaAumentos> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    if (campeon !== undefined && campeon !== null && (typeof campeon !== 'string' || !REGEX_ID_CAMPEON.test(campeon))) throw new Error('Argumentos no válidos');
    const d = await datos();
    if (!d) return { ok: false };
    const nombres = await (o.cargarAumentos?.() ?? Promise.resolve(new Map() as Aumentos)).catch(() => new Map() as Aumentos);
    const elegido = campeon ? [...d.campeones.values()].find((c) => c.id.toLowerCase() === campeon.toLowerCase()) : undefined;
    const conNombre = AUMENTOS_CAOS.filter((a) => nombres.has(a.id));
    const tiers = elegido ? tierList(elegido.perfil ?? null, conNombre) : null;
    const aumentos: AumentoLista[] = conNombre
      .map((a) => ({
        id: a.id,
        nombre: nombres.get(a.id)!.nombre,
        icono: nombres.get(a.id)!.icono,
        rareza: a.rareza === 'prismatico' || a.rareza === 'oro' ? a.rareza : ('plata' as const),
        etiquetas: a.etiquetas,
        familia: a.familia,
        ...(tiers?.get(a.id) ? { tier: tiers.get(a.id)!.tier } : {}),
      }))
      .sort((x, y) => x.nombre.localeCompare(y.nombre, localeActual()));
    return { ok: true, aumentos, campeones: listaDDragon(d), campeon: elegido?.id ?? null };
  });

  ipc.handle('coach:counters', async (e, campeon, rol): Promise<RespuestaCounters> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    if (typeof campeon !== 'string' || !REGEX_ID_CAMPEON.test(campeon) || !ROLES.includes(rol as Rol)) throw new Error('Argumentos no válidos');
    const d = await datos();
    const builds = o.builds();
    if (!d || !builds.obtenerCounters) return { ok: false };
    const r = await builds.obtenerCounters(campeon, rol as Rol);
    if (r.estado === 'no_disponible') return { ok: false };
    return { ok: true, version: d.version, counters: countersVista(r.counters, indiceCampeones(d), r.estado === 'sin_conexion') };
  });

  ipc.handle('coach:sinergias', async (e, campeon, rol): Promise<RespuestaSinergias> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    if (typeof campeon !== 'string' || !REGEX_ID_CAMPEON.test(campeon) || !ROLES.includes(rol as Rol)) throw new Error('Argumentos no válidos');
    const d = await datos();
    const builds = o.builds();
    if (!d || !builds.obtenerSinergias) return { ok: false };
    const r = await builds.obtenerSinergias(campeon, rol as Rol);
    if (r.estado === 'no_disponible') return { ok: false };
    return { ok: true, version: d.version, sinergias: sinergiasVista(r.sinergias, indiceCampeones(d), r.estado === 'sin_conexion') };
  });

  ipc.handle('coach:ficha-campeon', async (e, campeon): Promise<RespuestaFichaCampeon> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    if (typeof campeon !== 'string' || !REGEX_ID_CAMPEON.test(campeon)) throw new Error('Argumentos no válidos');
    const d = await datos();
    const builds = o.builds();
    if (!d || !builds.obtenerFicha) return { ok: false };
    const indice = indiceCampeones(d);
    const propio = indice.get(campeon.toLowerCase());
    if (!propio) return { ok: false };
    const r = await builds.obtenerFicha(propio.id, idiomaActual());
    if (r.estado === 'no_disponible') return { ok: false };
    const f = r.ficha;
    const parecidos = f.parecidos.map((p) => indice.get(p.toLowerCase())).filter((c): c is CampeonDDragon => !!c);
    return {
      ok: true,
      version: d.version,
      ficha: {
        campeon: propio,
        claves: f.claves,
        fortalezas: f.fortalezas,
        debilidades: f.debilidades,
        parecidos,
        ...(f.danio ? { danio: f.danio } : {}),
        sinConexion: r.estado === 'sin_conexion',
      },
    };
  });

  ipc.handle('coach:consejos-enfrentamiento', async (e, campeon, rival, rol): Promise<RespuestaConsejosEnfrentamiento> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    if (typeof campeon !== 'string' || !REGEX_ID_CAMPEON.test(campeon) || typeof rival !== 'string' || !REGEX_ID_CAMPEON.test(rival) || !ROLES.includes(rol as Rol)) {
      throw new Error('Argumentos no válidos');
    }
    const d = await datos();
    const builds = o.builds();
    if (!d || !builds.obtenerConsejosEnfrentamiento) return { ok: false };
    const indice = indiceCampeones(d);
    const propio = indice.get(campeon.toLowerCase());
    const contrario = indice.get(rival.toLowerCase());
    if (!propio || !contrario || propio.id === contrario.id) return { ok: false };
    const r = await builds.obtenerConsejosEnfrentamiento(propio.id, contrario.id, rol as Rol, idiomaActual());
    if (r.estado === 'no_disponible') return { ok: false };
    return { ok: true, consejos: { consejos: r.consejos.consejos, combos: r.consejos.combos ?? [], sinConexion: r.estado === 'sin_conexion' } };
  });

  ipc.handle('coach:build-de', async (e, campeon, rolCrudo, modoCrudo): Promise<RespuestaBuildDe> => {
    if (!o.esPrincipal(e.sender)) throw new Error('Remitente no permitido');
    const modo = validarModo(modoCrudo);
    const rolValido = rolCrudo === null ? !modo || !tieneRoles(modo) : ROLES.includes(rolCrudo as Rol);
    if (typeof campeon !== 'string' || !REGEX_ID_CAMPEON.test(campeon) || !modo || !rolValido) {
      throw new Error('Argumentos no válidos');
    }
    const rol: Rol | null = tieneRoles(modo) ? (rolCrudo as Rol) : null;
    const d = await datos();
    if (!d) return { ok: false, error: 'datos' };
    const entrada = [...d.campeones.entries()].find(([, c]) => mismoCampeon(c.id, campeon));
    if (!entrada) return { ok: false, error: 'campeon' };
    const [key, c] = entrada;
    const builds = o.builds();
    const [rolesDisponibles, resultado] = await Promise.all([
      rol ? builds.obtenerRoles(c.id) : Promise.resolve([]),
      builds.obtenerBuild(c.id, rol, modo),
    ]);
    let aumentos: Aumentos | undefined;
    if (resultado.estado !== 'no_disponible' && resultado.build.aumentosPopulares?.length) {
      try {
        aumentos = await o.cargarAumentos?.();
      } catch {
        aumentos = undefined;
      }
    }
    return {
      ok: true,
      campeon: { id: c.id, nombre: c.nombre, key },
      rol,
      modo,
      rolesDisponibles,
      resultado,
      version: d.version,
      recursos: resultado.estado === 'no_disponible' ? { objetos: {}, runas: {}, hechizos: {} } : recursosDe(resultado.build, d, aumentos),
    };
  });
}

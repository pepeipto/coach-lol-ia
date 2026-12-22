import type { CuotaApp, EstadoInvitacion, ResultadoCanje } from '../shared/tiposApp';

/*
 * «Invita a un amigo» y cuota restante: la app pregunta al servidor con las mismas cabeceras que la cuota del coach
 * con IA (licencia y dispositivo). Los motivos de rechazo del canje los explica la ventana con textos traducidos.
 */

export interface DepInvitacion {
  urlServidor: () => string;
  cabeceras: () => Promise<Record<string, string>>;
  fetch?: typeof fetch;
}

const TIEMPO_MS = 10_000;
const MOTIVOS = ['codigo_desconocido', 'codigo_propio', 'ya_canjeado', 'equipo_no_nuevo', 'misma_red', 'red_repetida', 'codigo_agotado', 'plan_de_pago'] as const;

const esNumero = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

export function crearInvitacion(dep: DepInvitacion) {
  const base = () => dep.urlServidor().replace(/\/+$/, '');
  const pedir = async (ruta: string, init: RequestInit = {}): Promise<Response> =>
    (dep.fetch ?? fetch)(`${base()}${ruta}`, {
      ...init,
      headers: { ...(await dep.cabeceras()), ...(init.body ? { 'content-type': 'application/json' } : {}) },
      signal: AbortSignal.timeout(TIEMPO_MS),
    });

  async function estado(): Promise<EstadoInvitacion | null> {
    try {
      const r = await pedir('/api/premium/invitacion');
      if (!r.ok) return null;
      const j = (await r.json()) as Partial<EstadoInvitacion>;
      if (typeof j.codigo !== 'string' || !esNumero(j.invitados) || !esNumero(j.tope) || !esNumero(j.saldo) || !esNumero(j.premio)) return null;
      return { codigo: j.codigo, invitados: j.invitados, tope: j.tope, saldo: j.saldo, premio: j.premio, yaCanjeado: j.yaCanjeado === true };
    } catch {
      return null;
    }
  }

  async function canjear(codigo: unknown): Promise<ResultadoCanje> {
    if (typeof codigo !== 'string' || codigo.length > 20) return { ok: false, motivo: 'codigo_desconocido' };
    try {
      const r = await pedir('/api/premium/invitacion/canjear', { method: 'POST', body: JSON.stringify({ codigo }) });
      if (r.ok) {
        const j = (await r.json()) as { premio?: unknown };
        return { ok: true, premio: esNumero(j.premio) ? j.premio : 3 };
      }
      const j = (await r.json().catch(() => ({}))) as { error?: unknown };
      const motivo = MOTIVOS.find((m) => m === j.error);
      return { ok: false, motivo: motivo ?? 'sin_conexion' };
    } catch {
      return { ok: false, motivo: 'sin_conexion' };
    }
  }

  /** Partidas con IA que te quedan este mes (cuota + regalo + paquetes); null si no se sabe. */
  async function cuota(): Promise<CuotaApp | null> {
    try {
      const r = await pedir('/api/premium/cuota');
      if (!r.ok) return null;
      const j = (await r.json()) as { plan?: unknown; usadas?: { partida?: unknown }; cuota?: { partida?: unknown }; extra?: unknown; invitacion?: unknown };
      const usadas = j.usadas?.partida;
      const total = j.cuota?.partida;
      if (typeof j.plan !== 'string' || !esNumero(usadas) || !esNumero(total)) return null;
      const extra = (esNumero(j.extra) ? j.extra : 0) + (esNumero(j.invitacion) ? j.invitacion : 0);
      return { plan: j.plan, partidasRestantes: Math.max(0, total - usadas) + extra };
    } catch {
      return null;
    }
  }

  return { estado, canjear, cuota };
}

/** Lo que se usa de ipcMain. */
export interface IpcInvitacion {
  handle(canal: string, manejador: (e: { sender: unknown }, ...args: unknown[]) => unknown): void;
}

export function registrarIpcInvitacion(ipc: IpcInvitacion, inv: ReturnType<typeof crearInvitacion>, esPrincipal: (sender: unknown) => boolean): void {
  const solo = (e: { sender: unknown }) => {
    if (!esPrincipal(e.sender)) throw new Error('Remitente no permitido');
  };
  ipc.handle('coach:invitacion', (e) => (solo(e), inv.estado()));
  ipc.handle('coach:invitacion-canjear', (e, codigo) => (solo(e), inv.canjear(codigo)));
  ipc.handle('coach:cuota', (e) => (solo(e), inv.cuota()));
}

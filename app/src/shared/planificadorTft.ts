import { REGEX_UNIDAD_TFT } from '@coach/shared';

/*
 * Planificador de equipo de TFT: tablero de 4 filas × 7 columnas (28 casillas, numeradas por filas) con hasta 10
 * unidades (el nivel máximo). Todo es local: el plan se guarda en el equipo y se comparte como código de texto o como
 * imagen. No lee nada de la partida (política de Riot).
 */

export const FILAS_TABLERO = 4;
export const COLUMNAS_TABLERO = 7;
export const CASILLAS = FILAS_TABLERO * COLUMNAS_TABLERO;
export const MAX_UNIDADES_PLAN = 10;

/** Casilla → id de la unidad. */
export type PlanTft = Record<number, string>;

const PREFIJO = 'CLT1:';

/** Quita lo no válido: casillas fuera del tablero, ids raros y lo que pase de 10 unidades. */
export function limpiarPlan(plan: unknown): PlanTft {
  const limpio: PlanTft = {};
  if (typeof plan !== 'object' || plan === null) return limpio;
  for (const [k, v] of Object.entries(plan as Record<string, unknown>)) {
    const casilla = Number(k);
    if (!Number.isInteger(casilla) || casilla < 0 || casilla >= CASILLAS) continue;
    if (typeof v !== 'string' || !REGEX_UNIDAD_TFT.test(v)) continue;
    if (Object.keys(limpio).length >= MAX_UNIDADES_PLAN) break;
    limpio[casilla] = v;
  }
  return limpio;
}

/** Código para compartir: «CLT1:» + base64 de «casilla=id» separados por comas. */
export function codificarPlan(plan: PlanTft): string {
  const texto = Object.entries(limpiarPlan(plan))
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([c, id]) => `${c}=${id}`)
    .join(',');
  return PREFIJO + btoa(texto);
}

/** Lo contrario; null si el código no es válido. */
export function decodificarPlan(codigo: string): PlanTft | null {
  const c = codigo.trim();
  if (!c.startsWith(PREFIJO)) return null;
  let texto: string;
  try {
    texto = atob(c.slice(PREFIJO.length));
  } catch {
    return null;
  }
  const plan: Record<string, string> = {};
  if (texto !== '') {
    for (const par of texto.split(',')) {
      const [k, v] = par.split('=');
      if (k === undefined || v === undefined) return null;
      plan[k] = v;
    }
  }
  return limpiarPlan(plan);
}

/** Pone una unidad en una casilla (si hay sitio y no está ya esa unidad); devuelve el plan nuevo. */
export function ponerUnidad(plan: PlanTft, casilla: number, id: string): PlanTft {
  if (casilla < 0 || casilla >= CASILLAS) return plan;
  const sin = { ...plan };
  delete sin[casilla];
  if (Object.values(sin).includes(id)) return plan;
  if (Object.keys(sin).length >= MAX_UNIDADES_PLAN) return plan;
  return { ...sin, [casilla]: id };
}

export function quitarUnidad(plan: PlanTft, casilla: number): PlanTft {
  const nuevo = { ...plan };
  delete nuevo[casilla];
  return nuevo;
}

/** Primera casilla libre (por filas); -1 si el tablero está lleno. */
export function primeraLibre(plan: PlanTft): number {
  for (let i = 0; i < CASILLAS; i++) if (plan[i] === undefined) return i;
  return -1;
}

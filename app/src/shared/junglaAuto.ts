// Jungla con ruta automática (experimental, apagada por defecto). Solo usa dato oficial de partida: el marcador de
// súbditos y monstruos del jugador (`scores.creepScore` de la Live Client Data API). Cuando ese marcador sube en
// ráfaga (un campamento se limpia a golpes seguidos) y luego se detiene, se da el campamento por limpiado y se marca
// el SIGUIENTE de la ruta elegida. No lee pantalla ni memoria, y solo toca tus propios campamentos (nunca los del
// rival). Si se desvía de lo que haces, se corrige pulsando el botón del campamento como siempre. Hecho con ayuda de IA.

import { CAMPAMENTOS_JUNGLA, restanteMarca, type MarcasJungla } from './jungla';
import type { IdCampamento } from './tiposApp';

export type InicioRuta = 'azul' | 'rojo';

/** Recorrido completo habitual: empezando por el Azul, o por el Rojo (el mismo en sentido contrario). */
export const RUTAS_JUNGLA: Record<InicioRuta, readonly IdCampamento[]> = {
  azul: ['azul', 'gromp', 'lobos', 'aviar', 'rojo', 'krugs'],
  rojo: ['rojo', 'krugs', 'aviar', 'lobos', 'gromp', 'azul'],
};

/** Segundos sin subir el marcador para dar la ráfaga por terminada (un campamento deja de golpearse). */
export const PAUSA_LIMPIEZA_S = 4;
/** Monstruos mínimos de una ráfaga para contarla como campamento (un súbdito suelto no cuenta). */
export const MONSTRUOS_MINIMOS = 2;
/** Una ráfaga que dura más que esto no es un campamento: se parte (limpieza larga, súbditos de línea…). */
export const RAFAGA_MAXIMA_S = 40;

/**
 * Detecta limpiezas de campamento a partir del marcador de CS. Se alimenta con cada estado de la partida; devuelve el
 * momento (segundos de partida) en que se subió el último monstruo de una ráfaga ya terminada, o null.
 */
export class DetectorLimpieza {
  private ultimoCs: number | null = null;
  private inicio: number | null = null;
  private ultimaSubida = 0;
  private monstruos = 0;

  reiniciar(): void {
    this.ultimoCs = null;
    this.inicio = null;
    this.monstruos = 0;
  }

  alEstado(tiempo: number, cs: number): number | null {
    const previo = this.ultimoCs;
    this.ultimoCs = cs;
    if (previo === null) return null;
    // Un marcador que baja (reinicio de partida, dato raro) borra la ráfaga.
    if (cs < previo) {
      this.inicio = null;
      this.monstruos = 0;
      return null;
    }
    if (cs > previo) {
      if (this.inicio === null) {
        this.inicio = tiempo;
        this.monstruos = 0;
      }
      this.monstruos += cs - previo;
      this.ultimaSubida = tiempo;
    }
    if (this.inicio === null) return null;
    const terminada = tiempo - this.ultimaSubida >= PAUSA_LIMPIEZA_S || tiempo - this.inicio >= RAFAGA_MAXIMA_S;
    if (!terminada) return null;
    const valida = this.monstruos >= MONSTRUOS_MINIMOS;
    const cuando = this.ultimaSubida;
    this.inicio = null;
    this.monstruos = 0;
    return valida ? cuando : null;
  }
}

/** Tolerancia para dar por aparecido un campamento a punto de salir (segundos). */
const MARGEN_APARICION_S = 5;

/** Un campamento está listo para limpiarse: ya ha salido y, si se marcó, ya ha reaparecido. */
function listo(marcas: MarcasJungla, id: IdCampamento, tiempo: number): boolean {
  const def = CAMPAMENTOS_JUNGLA.find((c) => c.id === id)!;
  const restante = restanteMarca(marcas, id, tiempo);
  if (restante !== null) return restante <= MARGEN_APARICION_S;
  return tiempo >= def.aparece - MARGEN_APARICION_S;
}

/**
 * Tras una limpieza, el campamento de la ruta que toca: el siguiente a `puntero` que ya esté listo (si uno aún no ha
 * salido o no ha reaparecido, se salta). Devuelve el campamento y el nuevo puntero, o null si ninguno está listo.
 */
export function siguienteDeRuta(
  ruta: readonly IdCampamento[],
  puntero: number,
  marcas: MarcasJungla,
  tiempo: number,
): { id: IdCampamento; puntero: number } | null {
  for (let i = 0; i < ruta.length; i++) {
    const p = (puntero + i) % ruta.length;
    const id = ruta[p]!;
    if (listo(marcas, id, tiempo)) return { id, puntero: (p + 1) % ruta.length };
  }
  return null;
}

/** Marca el campamento como limpiado en `tiempo` (sin la lógica de «clic por error» del marcado a mano). */
export function marcarAutomatico(marcas: MarcasJungla, id: IdCampamento, tiempo: number): MarcasJungla {
  return { ...marcas, [id]: tiempo };
}

import { describe, expect, it } from 'vitest';
import { DetectorLimpieza, marcarAutomatico, PAUSA_LIMPIEZA_S, RUTAS_JUNGLA, siguienteDeRuta } from '../src/shared/junglaAuto';

/** Alimenta el detector con un estado por segundo y devuelve lo detectado. */
function pasar(d: DetectorLimpieza, serie: [number, number][]): (number | null)[] {
  return serie.map(([t, cs]) => d.alEstado(t, cs));
}

describe('DetectorLimpieza', () => {
  it('una ráfaga de monstruos seguida de una pausa es una limpieza, fechada en la última subida', () => {
    const d = new DetectorLimpieza();
    const r = pasar(d, [[100, 0], [101, 0], [102, 1], [103, 1], [104, 2], [105, 3], [106, 3], [107, 3], [108, 3], [109, 3], [110, 3]]);
    expect(r.filter((x) => x !== null)).toEqual([105]);
    // Detectada al cumplirse la pausa, no antes.
    expect(r[8]).toBeNull();
    expect(r[9]).toBe(105);
  });

  it('un monstruo suelto no cuenta; una ráfaga nueva después sí', () => {
    const d = new DetectorLimpieza();
    const r = pasar(d, [[100, 0], [101, 1], [102, 1], [103, 1], [104, 1], [105, 1], [110, 3], [111, 4], [112, 4], [113, 4], [114, 4], [115, 4]]);
    expect(r.filter((x) => x !== null)).toEqual([111]);
  });

  it('un marcador que baja borra la ráfaga', () => {
    const d = new DetectorLimpieza();
    const r = pasar(d, [[100, 5], [101, 7], [102, 0], [103, 0], [104, 0], [105, 0], [106, 0], [107, 0]]);
    expect(r.every((x) => x === null)).toBe(true);
  });

  it('una ráfaga demasiado larga se corta', () => {
    const d = new DetectorLimpieza();
    const serie: [number, number][] = [[0, 0]];
    for (let s = 1; s <= 60; s++) serie.push([s, s]);
    expect(pasar(d, serie).some((x) => x !== null)).toBe(true);
  });

  it('reiniciar() empieza de cero', () => {
    const d = new DetectorLimpieza();
    d.alEstado(100, 0);
    d.alEstado(101, 3);
    d.reiniciar();
    expect(pasar(d, [[102, 3], [103, 3], [104, 3], [105, 3], [106, 3], [107, 3]]).every((x) => x === null)).toBe(true);
    expect(PAUSA_LIMPIEZA_S).toBeGreaterThan(0);
  });
});

describe('siguienteDeRuta', () => {
  const ruta = RUTAS_JUNGLA.azul;

  it('empezando por el Azul, tras la primera limpieza toca el Azul y luego Gromp', () => {
    const a = siguienteDeRuta(ruta, 0, {}, 100);
    expect(a).toEqual({ id: 'azul', puntero: 1 });
    const b = siguienteDeRuta(ruta, a!.puntero, marcarAutomatico({}, 'azul', 100), 130);
    expect(b).toEqual({ id: 'gromp', puntero: 2 });
  });

  it('salta lo que aún no ha salido o no ha reaparecido', () => {
    // A los 60 s Gromp (67 s) casi está; a los 40 s todavía no ha salido nada: no hay siguiente.
    expect(siguienteDeRuta(ruta, 0, {}, 40)).toBeNull();
    // El Azul marcado hace poco no ha vuelto (300 s): se salta al Gromp.
    const marcas = marcarAutomatico({}, 'azul', 120);
    expect(siguienteDeRuta(ruta, 0, marcas, 150)).toEqual({ id: 'gromp', puntero: 2 });
  });

  it('da la vuelta a la ruta', () => {
    expect(siguienteDeRuta(ruta, 6, {}, 600)).toEqual({ id: 'azul', puntero: 1 });
    expect(siguienteDeRuta(ruta, 5, {}, 600)).toEqual({ id: 'krugs', puntero: 0 });
  });

  it('la ruta del Rojo recorre los mismos campamentos en sentido contrario', () => {
    expect([...RUTAS_JUNGLA.rojo]).toEqual(['rojo', 'krugs', 'aviar', 'lobos', 'gromp', 'azul']);
    expect([...RUTAS_JUNGLA.rojo].sort()).toEqual([...RUTAS_JUNGLA.azul].sort());
  });
});

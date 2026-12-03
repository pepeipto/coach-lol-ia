import { describe, expect, it } from 'vitest';
import { codificarPlan, decodificarPlan, limpiarPlan, MAX_UNIDADES_PLAN, ponerUnidad, primeraLibre, quitarUnidad } from '../src/shared/planificadorTft';

describe('planificador de TFT', () => {
  it('codifica y decodifica sin perder nada', () => {
    const plan = { 0: 'TFT19_Jinx', 13: 'TFT19_Ahri', 27: 'TFT19_Zed' };
    const codigo = codificarPlan(plan);
    expect(codigo.startsWith('CLT1:')).toBe(true);
    expect(decodificarPlan(codigo)).toEqual(plan);
  });

  it('rechaza códigos que no son nuestros o están rotos', () => {
    expect(decodificarPlan('hola')).toBeNull();
    expect(decodificarPlan('CLT1:***')).toBeNull();
    expect(decodificarPlan('CLT1:' + btoa('sin-igual'))).toBeNull();
    expect(decodificarPlan('CLT1:')).toEqual({});
  });

  it('limpia casillas fuera del tablero, ids raros y pasa de 10', () => {
    expect(limpiarPlan({ 99: 'TFT19_A', '-1': 'TFT19_B', 3: '<script>', 4: 'TFT19_C' })).toEqual({ 4: 'TFT19_C' });
    const muchas = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [i, `TFT19_U${i}`]));
    expect(Object.keys(limpiarPlan(muchas))).toHaveLength(MAX_UNIDADES_PLAN);
  });

  it('pone, mueve, quita y no repite unidades ni pasa del máximo', () => {
    let p = ponerUnidad({}, 0, 'TFT19_A');
    p = ponerUnidad(p, 1, 'TFT19_A');
    expect(p).toEqual({ 0: 'TFT19_A' });
    p = ponerUnidad(p, 0, 'TFT19_B');
    expect(p).toEqual({ 0: 'TFT19_B' });
    expect(primeraLibre(p)).toBe(1);
    expect(quitarUnidad(p, 0)).toEqual({});
    let lleno = {};
    for (let i = 0; i < 12; i++) lleno = ponerUnidad(lleno, i, `TFT19_U${i}`);
    expect(Object.keys(lleno)).toHaveLength(MAX_UNIDADES_PLAN);
  });
});

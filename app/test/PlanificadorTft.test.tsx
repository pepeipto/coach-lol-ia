// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlanificadorTft } from '../src/renderer/principal/vistas/PlanificadorTft';
import { establecerIdioma } from '../src/shared/i18n';
import type { ApiCoach } from '../src/shared/tiposApp';

afterEach(cleanup);
beforeEach(() => {
  establecerIdioma('es');
  localStorage.clear();
  window.coach = {
    tftCampeones: vi.fn().mockResolvedValue({
      ok: true,
      set: 19,
      campeones: [
        { id: 'TFT19_Jinx', nombre: 'Jinx', coste: 1 },
        { id: 'TFT19_Zed', nombre: 'Zed', coste: 3 },
      ],
    }),
  } as unknown as ApiCoach;
});

describe('PlanificadorTft', () => {
  it('coloca unidades en la primera casilla libre, las quita al pulsarlas y recuerda el plan', async () => {
    render(<PlanificadorTft />);
    await userEvent.click(await screen.findByTitle('Poner a Jinx'));
    expect(screen.getByText('1 de 10 unidades')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('coachlolia.tft.plan')!)).toEqual({ 0: 'TFT19_Jinx' });
    await userEvent.click(screen.getByRole('button', { name: 'Quitar Jinx' }));
    expect(screen.getByText('0 de 10 unidades')).toBeTruthy();
  });

  it('elige casilla vacía y pone ahí la unidad', async () => {
    render(<PlanificadorTft />);
    await userEvent.click(await screen.findByRole('button', { name: 'Casilla vacía 10' }));
    await userEvent.click(screen.getByTitle('Poner a Zed'));
    expect(JSON.parse(localStorage.getItem('coachlolia.tft.plan')!)).toEqual({ 9: 'TFT19_Zed' });
  });

  it('importa un código y avisa si no es válido', async () => {
    render(<PlanificadorTft />);
    const campo = await screen.findByLabelText('Código de equipo');
    await userEvent.type(campo, 'basura');
    await userEvent.click(screen.getByRole('button', { name: /Importar/ }));
    expect(screen.getByText('Ese código no es válido.')).toBeTruthy();
    await userEvent.clear(campo);
    await userEvent.type(campo, 'CLT1:' + btoa('2=TFT19_Zed'));
    await userEvent.click(screen.getByRole('button', { name: /Importar/ }));
    expect(screen.getByText('Equipo importado.')).toBeTruthy();
    expect(screen.getByText('1 de 10 unidades')).toBeTruthy();
  });
});

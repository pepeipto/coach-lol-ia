// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { filtrarAumentos, VistaAumentos } from '../src/renderer/principal/vistas/VistaAumentos';
import { t } from '../src/shared/i18n';
import type { ApiCoach, AumentoLista } from '../src/shared/tiposApp';

afterEach(cleanup);

const A = (o: Partial<AumentoLista> & Pick<AumentoLista, 'id' | 'nombre'>): AumentoLista => ({ icono: null, rareza: 'oro', etiquetas: [], familia: null, ...o });
const LISTA: AumentoLista[] = [
  A({ id: 1, nombre: 'Goliat', rareza: 'prismatico', etiquetas: ['tanque'] }),
  A({ id: 2, nombre: 'Científico loco', rareza: 'prismatico', etiquetas: ['ap', 'habilidades'] }),
  A({ id: 3, nombre: 'Pan y mantequilla', rareza: 'plata', etiquetas: ['ad'], familia: 'pan' }),
];
const CAMPEONES = [{ id: 'Ahri', nombre: 'Ahri', key: 103 }];

let aumentos: ReturnType<typeof vi.fn>;
beforeEach(() => {
  aumentos = vi.fn().mockResolvedValue({ ok: true, aumentos: LISTA, campeones: CAMPEONES, campeon: null });
  window.coach = { aumentos } as unknown as ApiCoach;
});

describe('filtrarAumentos', () => {
  it('filtra por nombre sin tildes, por rareza y por etiqueta', () => {
    expect(filtrarAumentos(LISTA, { busqueda: 'cientifico', rareza: 'todas', etiqueta: null }).map((a) => a.id)).toEqual([2]);
    expect(filtrarAumentos(LISTA, { busqueda: '', rareza: 'plata', etiqueta: null }).map((a) => a.id)).toEqual([3]);
    expect(filtrarAumentos(LISTA, { busqueda: '', rareza: 'todas', etiqueta: 'tanque' }).map((a) => a.id)).toEqual([1]);
  });
  it('con campeón elegido, los mejores tiers primero', () => {
    const con = [A({ id: 1, nombre: 'B', tier: 'B' }), A({ id: 2, nombre: 'S', tier: 'S' }), A({ id: 3, nombre: 'A', tier: 'A' })];
    expect(filtrarAumentos(con, { busqueda: '', rareza: 'todas', etiqueta: null }).map((a) => a.tier)).toEqual(['S', 'A', 'B']);
  });
});

describe('VistaAumentos', () => {
  it('enseña los aumentos agrupados por rareza, con sus etiquetas y su familia', async () => {
    render(<VistaAumentos />);
    const prismaticos = await screen.findByRole('region', { name: t('overlay.aumentos.rareza.prismatico') });
    expect(within(prismaticos).getByText('Goliat')).toBeTruthy();
    expect(within(prismaticos).getByText(t('aumentos.etiqueta.tanque'))).toBeTruthy();
    const plata = screen.getByRole('region', { name: t('overlay.aumentos.rareza.plata') });
    expect(within(plata).getByText(t('overlay.aumentos.combo.familia.pan'))).toBeTruthy();
    expect(screen.queryByRole('region', { name: t('overlay.aumentos.rareza.oro') })).toBeNull();
  });

  it('el buscador filtra y avisa si no hay coincidencias', async () => {
    render(<VistaAumentos />);
    await screen.findByText('Goliat');
    await userEvent.type(screen.getByRole('searchbox'), 'cient');
    expect(screen.queryByText('Goliat')).toBeNull();
    expect(screen.getByText('Científico loco')).toBeTruthy();
    await userEvent.clear(screen.getByRole('searchbox'));
    await userEvent.type(screen.getByRole('searchbox'), 'zzzz');
    expect(screen.getByText(t('aumentos.vacio'))).toBeTruthy();
  });

  it('al elegir un campeón vuelve a pedir los aumentos con su id y enseña el tier', async () => {
    render(<VistaAumentos />);
    await screen.findByText('Goliat');
    aumentos.mockResolvedValueOnce({ ok: true, aumentos: [A({ id: 1, nombre: 'Goliat', rareza: 'prismatico', tier: 'S' })], campeones: CAMPEONES, campeon: 'Ahri' });
    await userEvent.selectOptions(screen.getByLabelText(t('aumentos.campeon')), 'Ahri');
    expect(aumentos).toHaveBeenLastCalledWith('Ahri');
    expect(await screen.findByLabelText(t('overlay.aumentos.tier', { tier: 'S' }))).toBeTruthy();
    expect(screen.getByText(t('aumentos.pieCampeon'))).toBeTruthy();
  });

  it('con un error enseña el aviso y deja reintentar', async () => {
    aumentos.mockRejectedValueOnce(new Error('x'));
    render(<VistaAumentos />);
    expect(await screen.findByText(t('aumentos.errorTitulo'))).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: t('campeones.reintentar') }));
    expect(await screen.findByText('Goliat')).toBeTruthy();
  });
});

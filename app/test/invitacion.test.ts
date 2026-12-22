import { describe, expect, it, vi } from 'vitest';
import { crearInvitacion } from '../src/main/invitacion';

const resp = (cuerpo: unknown, status = 200) => ({ ok: status < 400, status, json: async () => cuerpo }) as unknown as Response;
const montar = (f: typeof fetch) => crearInvitacion({ urlServidor: () => 'https://api.test/', cabeceras: async () => ({ 'x-coach-dispositivo': 'd' }), fetch: f });

describe('invitación (proceso principal)', () => {
  it('lee el estado y descarta respuestas mal formadas', async () => {
    const bueno = { codigo: 'ABCDEFGH', invitados: 1, tope: 5, saldo: 3, premio: 3, yaCanjeado: false };
    const f = vi.fn().mockResolvedValueOnce(resp(bueno)).mockResolvedValueOnce(resp({ codigo: 5 }));
    const inv = montar(f as unknown as typeof fetch);
    expect(await inv.estado()).toEqual(bueno);
    expect(await inv.estado()).toBeNull();
    expect(f.mock.calls[0]![0]).toBe('https://api.test/api/premium/invitacion');
  });

  it('canjea y traduce los rechazos del servidor', async () => {
    const f = vi
      .fn()
      .mockResolvedValueOnce(resp({ ok: true, premio: 3 }))
      .mockResolvedValueOnce(resp({ error: 'misma_red' }, 409))
      .mockRejectedValueOnce(new Error('red'));
    const inv = montar(f as unknown as typeof fetch);
    expect(await inv.canjear('ABCDEFGH')).toEqual({ ok: true, premio: 3 });
    expect(await inv.canjear('ABCDEFGH')).toEqual({ ok: false, motivo: 'misma_red' });
    expect(await inv.canjear('ABCDEFGH')).toEqual({ ok: false, motivo: 'sin_conexion' });
    expect(await inv.canjear(42)).toEqual({ ok: false, motivo: 'codigo_desconocido' });
  });

  it('calcula las partidas que quedan sumando regalo y paquetes', async () => {
    const f = vi.fn().mockResolvedValue(resp({ plan: 'gratis', usadas: { partida: 2 }, cuota: { partida: 3 }, extra: 0, invitacion: 3 }));
    expect(await montar(f as unknown as typeof fetch).cuota()).toEqual({ plan: 'gratis', partidasRestantes: 4 });
  });
});

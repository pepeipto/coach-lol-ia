import { describe, expect, it } from 'vitest';
import { parcheVisible } from '../src/shared/parche';

describe('parcheVisible', () => {
  it('convierte el número de Data Dragon en el del parche', () => {
    expect(parcheVisible('16.23')).toBe('26.23');
    expect(parcheVisible('16.22.1')).toBe('26.22.1');
    expect(parcheVisible('15.1')).toBe('25.1');
  });
  it('deja igual lo que ya está bien o no es un parche', () => {
    expect(parcheVisible('26.23')).toBe('26.23');
    expect(parcheVisible('14.24')).toBe('14.24');
    expect(parcheVisible('?')).toBe('?');
    expect(parcheVisible('')).toBe('');
  });
});

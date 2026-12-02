// Número de parche tal como lo ve el jugador. Data Dragon numera con 15.x, 16.x… los parches que desde 2025 se
// llaman 25.x, 26.x…: «16.23» es el parche 26.23. Hecho con ayuda de IA.

/** «16.23» → «26.23». Los parches antiguos (14.x o menos) y los textos que no son un parche se dejan igual. */
export function parcheVisible(parche: string): string {
  const m = /^(\d+)\.(\d+)(.*)$/.exec(parche.trim());
  if (!m) return parche;
  const mayor = Number(m[1]);
  return mayor >= 15 && mayor <= 19 ? `${mayor + 10}.${m[2]}${m[3]}` : parche;
}

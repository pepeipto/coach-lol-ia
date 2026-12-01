import { TriangleAlert } from 'lucide-react';
import type { PeligroGank } from '../../../shared/tiposApp';

import sangre from '../assets/peligro/sangre.png';
import goteo from '../assets/peligro/goteo.png';

/**
 * 3.18: borde de «posible gank» alrededor de toda la pantalla, con una etiqueta pequeña arriba. No recibe el ratón
 * (pointer-events: none) y se apaga solo con su animación CSS; Overlay lo retira al acabar `duracionMs`.
 * 3.24: marca de sangre: salpicadura que golpea los bordes y gotea desde arriba. Son dos imágenes propias, con un solo
 * movimiento de entrada y sin animaciones infinitas (cuida los fps).
 */
export function BordePeligro({ peligro }: { peligro: PeligroGank }) {
  return (
    <div className="ov-peligro" data-motivo={peligro.motivo} role="alert" style={{ ['--peligro-ms' as string]: `${peligro.duracionMs}ms` }}>
      <img className="ov-peligro-sangre" src={sangre} alt="" aria-hidden="true" draggable={false} />
      <img className="ov-peligro-goteo" src={goteo} alt="" aria-hidden="true" draggable={false} />
      <div className="ov-peligro-etiqueta">
        <TriangleAlert size={16} strokeWidth={2.4} aria-hidden="true" />
        <b>{peligro.etiqueta}</b>
        <span>{peligro.texto}</span>
      </div>
    </div>
  );
}

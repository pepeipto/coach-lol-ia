import { ClipboardPaste, Copy, Download, Eraser, Hexagon, LoaderCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { t } from '../../../shared/i18n';
import {
  CASILLAS,
  codificarPlan,
  COLUMNAS_TABLERO,
  decodificarPlan,
  FILAS_TABLERO,
  limpiarPlan,
  MAX_UNIDADES_PLAN,
  ponerUnidad,
  primeraLibre,
  quitarUnidad,
  type PlanTft,
} from '../../../shared/planificadorTft';
import type { ElementoTftVista, RespuestaCampeonesTft } from '../../../shared/tiposApp';
import { Aviso, Boton, clases, Tarjeta } from '../../comun/componentes';
import { EstadoVacio } from './EstadoVacio';
import { IconoTft } from './VistaTft';

/*
 * Planificador de equipo de TFT (como el de Blitz, pero local): tablero hexagonal 4×7, hasta 10 unidades del set
 * actual, guardado en el equipo y compartible como código o imagen. Hecho con ayuda de IA.
 */

const CLAVE = 'coachlolia.tft.plan';
const COLORES_COSTE: Record<number, string> = { 1: '#8a94a6', 2: '#2fbf71', 3: '#4f7cff', 4: '#b05cf0', 5: '#f0b429' };

function leerGuardado(): PlanTft {
  try {
    return limpiarPlan(JSON.parse(localStorage.getItem(CLAVE) ?? '{}'));
  } catch {
    return {};
  }
}

/** Dibuja el tablero en un PNG (sin iconos remotos: el lienzo no se puede exportar con imágenes de otro origen). */
export function dibujarPlan(plan: PlanTft, unidades: Map<string, ElementoTftVista>, lienzo: HTMLCanvasElement): void {
  const R = 46;
  const ancho = Math.sqrt(3) * R;
  const margen = 30;
  lienzo.width = Math.ceil(COLUMNAS_TABLERO * ancho + ancho / 2 + margen * 2);
  lienzo.height = Math.ceil(FILAS_TABLERO * R * 1.5 + R * 0.5 + margen * 2 + 36);
  const g = lienzo.getContext('2d');
  if (!g) return;
  g.fillStyle = '#0f1424';
  g.fillRect(0, 0, lienzo.width, lienzo.height);
  g.textAlign = 'center';
  for (let i = 0; i < CASILLAS; i++) {
    const fila = Math.floor(i / COLUMNAS_TABLERO);
    const col = i % COLUMNAS_TABLERO;
    // La fila de abajo del juego (la primera de la lista) queda abajo: se pinta de arriba abajo al revés.
    const f = FILAS_TABLERO - 1 - fila;
    const cx = margen + ancho / 2 + col * ancho + (fila % 2 === 1 ? ancho / 2 : 0);
    const cy = margen + R + f * R * 1.5;
    g.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 180) * (60 * k - 30);
      const x = cx + (R - 2) * Math.cos(a);
      const y = cy + (R - 2) * Math.sin(a);
      if (k === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    const u = plan[i] ? unidades.get(plan[i]!) : undefined;
    const color = u ? (COLORES_COSTE[Math.min(u.coste ?? 1, 5)] ?? '#8a94a6') : '#2a3350';
    g.fillStyle = u ? color + '55' : '#171e33';
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = color;
    g.stroke();
    if (plan[i]) {
      g.fillStyle = '#ffffff';
      g.font = 'bold 13px sans-serif';
      const nombre = u?.nombre ?? plan[i]!.replace(/^TFT\d+_/i, '');
      g.fillText(nombre.length > 11 ? nombre.slice(0, 10) + '…' : nombre, cx, cy + 5);
    }
  }
  g.fillStyle = '#8b97b8';
  g.font = '13px sans-serif';
  g.textAlign = 'right';
  g.fillText('Coach LoL IA · coachlolia.com', lienzo.width - margen, lienzo.height - 14);
}

export function PlanificadorTft() {
  const [datos, setDatos] = useState<RespuestaCampeonesTft | 'cargando'>('cargando');
  const [intento, setIntento] = useState(0);
  const [plan, setPlan] = useState<PlanTft>(leerGuardado);
  const [casilla, setCasilla] = useState<number | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [codigo, setCodigo] = useState('');
  const [aviso, setAviso] = useState<{ tono: 'info' | 'aviso'; texto: string } | null>(null);

  useEffect(() => {
    let vigente = true;
    const pedir = window.coach?.tftCampeones;
    if (!pedir) return setDatos({ ok: false, motivo: 'sin_conexion' });
    setDatos('cargando');
    pedir().then(
      (r) => vigente && setDatos(r),
      () => vigente && setDatos({ ok: false, motivo: 'sin_conexion' }),
    );
    return () => {
      vigente = false;
    };
  }, [intento]);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(plan));
    } catch {
      /* sin almacenamiento: solo no se recuerda */
    }
  }, [plan]);

  const unidades = useMemo(() => new Map(typeof datos === 'object' && datos.ok ? datos.campeones.map((c) => [c.id, c]) : []), [datos]);
  const n = Object.keys(plan).length;

  const elegir = (id: string) => {
    const destino = casilla !== null ? casilla : primeraLibre(plan);
    if (destino < 0) return;
    const nuevo = ponerUnidad(plan, destino, id);
    setPlan(nuevo);
    if (nuevo !== plan) setCasilla(null);
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codificarPlan(plan));
      setAviso({ tono: 'info', texto: t('tft.plan.copiado') });
    } catch {
      setAviso({ tono: 'aviso', texto: t('tft.plan.copiarFallo') });
    }
  };
  const importar = () => {
    const p = decodificarPlan(codigo);
    if (!p) return setAviso({ tono: 'aviso', texto: t('tft.plan.codigoInvalido') });
    setPlan(p);
    setCodigo('');
    setAviso({ tono: 'info', texto: t('tft.plan.importado') });
  };
  const descargar = () => {
    const lienzo = document.createElement('canvas');
    dibujarPlan(plan, unidades, lienzo);
    const a = document.createElement('a');
    a.href = lienzo.toDataURL('image/png');
    a.download = 'equipo-tft-coachlolia.png';
    a.click();
  };

  if (datos === 'cargando')
    return (
      <p className="texto-secundario" aria-busy="true">
        <LoaderCircle size={14} className="girando" aria-hidden="true" /> {t('tft.cargando')}
      </p>
    );
  if (!datos.ok)
    return (
      <EstadoVacio icono={<Hexagon size={28} />} titulo={t('tft.plan.sinDatos')} descripcion={t('tft.plan.sinDatosDesc')}>
        <Boton onClick={() => setIntento((x) => x + 1)}>{t('tft.reintentar')}</Boton>
      </EstadoVacio>
    );

  const filtro = busqueda.trim().toLowerCase();
  const lista = datos.campeones.filter((c) => !filtro || c.nombre.toLowerCase().includes(filtro));
  return (
    <div className="tft-plan">
      <Tarjeta titulo={t('tft.plan.titulo')} icono={<Hexagon size={15} />}>
        <p className="texto-secundario">{t('tft.plan.desc', { max: MAX_UNIDADES_PLAN })}</p>
        <div className="tft-tablero" role="group" aria-label={t('tft.plan.tablero')}>
          {Array.from({ length: FILAS_TABLERO }, (_, f) => FILAS_TABLERO - 1 - f).map((fila) => (
            <div key={fila} className={clases('tft-tablero-fila', fila % 2 === 1 && 'desplazada')}>
              {Array.from({ length: COLUMNAS_TABLERO }, (_, col) => {
                const i = fila * COLUMNAS_TABLERO + col;
                const u = plan[i] ? unidades.get(plan[i]!) : undefined;
                return (
                  <button
                    key={i}
                    type="button"
                    className={clases('tft-hex', plan[i] && 'ocupada', casilla === i && 'elegida', u?.coste ? `coste-${Math.min(u.coste, 5)}` : undefined)}
                    aria-label={plan[i] ? t('tft.plan.quitarUnidad', { nombre: u?.nombre ?? plan[i]! }) : t('tft.plan.casillaVacia', { n: i + 1 })}
                    onClick={() => (plan[i] ? setPlan(quitarUnidad(plan, i)) : setCasilla(casilla === i ? null : i))}
                  >
                    {u ? <IconoTft e={u} tamano={44} /> : plan[i] ? plan[i] : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="tft-plan-acciones">
          <span className="texto-secundario">{t('tft.plan.cuenta', { n, max: MAX_UNIDADES_PLAN })}</span>
          <Boton variante="fantasma" onClick={() => { setPlan({}); setCasilla(null); }} disabled={n === 0}>
            <Eraser size={14} aria-hidden="true" /> {t('tft.plan.vaciar')}
          </Boton>
          <Boton variante="fantasma" onClick={copiar} disabled={n === 0}>
            <Copy size={14} aria-hidden="true" /> {t('tft.plan.copiar')}
          </Boton>
          <Boton variante="fantasma" onClick={descargar} disabled={n === 0}>
            <Download size={14} aria-hidden="true" /> {t('tft.plan.imagen')}
          </Boton>
        </div>
        <div className="tft-plan-importar">
          <input
            type="text"
            aria-label={t('tft.plan.codigo')}
            placeholder={t('tft.plan.codigoPlaceholder')}
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
          <Boton onClick={importar} disabled={codigo.trim() === ''}>
            <ClipboardPaste size={14} aria-hidden="true" /> {t('tft.plan.importar')}
          </Boton>
        </div>
        {aviso && <Aviso tono={aviso.tono}>{aviso.texto}</Aviso>}
      </Tarjeta>
      <Tarjeta titulo={t('tft.plan.unidades', { set: datos.set })} icono={<Hexagon size={15} />}>
        <input
          type="search"
          className="tft-plan-buscar"
          aria-label={t('tft.plan.buscar')}
          placeholder={t('tft.plan.buscar')}
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          spellCheck={false}
          autoComplete="off"
        />
        <ul className="tft-plan-lista">
          {lista.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={clases('tft-unidad', c.coste ? `coste-${Math.min(c.coste, 5)}` : undefined, Object.values(plan).includes(c.id) && 'usada')}
                onClick={() => elegir(c.id)}
                title={t('tft.plan.poner', { nombre: c.nombre })}
              >
                <span className="tft-retrato">
                  <IconoTft e={c} tamano={44} />
                </span>
                <span className="tft-unidad-nombre">{c.nombre}</span>
              </button>
            </li>
          ))}
        </ul>
      </Tarjeta>
    </div>
  );
}

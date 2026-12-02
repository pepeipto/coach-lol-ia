import { Search, Sparkles } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { localeActual, t } from '../../../shared/i18n';
import type { AumentoLista, RespuestaAumentos } from '../../../shared/tiposApp';
import { Boton, Esqueleto, Pestanas, clases } from '../../comun/componentes';
import { CabeceraVista } from './CabeceraVista';
import { EstadoVacio } from './EstadoVacio';
import { normalizarBusqueda } from './listaCampeones';

/*
 * Página «Aumentos» (ARAM: Caos): todos los aumentos por rareza, con buscador, filtro por lo que hacen y, si eliges un
 * campeón, el tier de encaje con él. Política de Riot (Game Policy): sin % de victorias de aumentos; el tier sale del
 * encaje con el campeón (ver consejos/aumentosCaos.ts), nunca de partidas. Hecho con ayuda de IA.
 */

type Datos = Extract<RespuestaAumentos, { ok: true }>;
type Rareza = AumentoLista['rareza'];
const RAREZAS: Rareza[] = ['prismatico', 'oro', 'plata'];
type FiltroRareza = Rareza | 'todas';

/** Tarjeta de un aumento: icono (con su tier si hay campeón), nombre, familia y lo que hace. */
export function TarjetaAumento({ a }: { a: AumentoLista }) {
  return (
    <li className={clases('aumento-tarjeta', `rareza-${a.rareza}`)} data-aumento={a.id}>
      <span className="aumento-icono">
        {a.icono ? <img src={a.icono} alt="" width={44} height={44} loading="lazy" /> : <Sparkles size={22} aria-hidden="true" />}
        {a.tier && (
          <b className={`ov-aum-tier tier-${a.tier}`} aria-label={t('overlay.aumentos.tier', { tier: a.tier })}>
            {a.tier}
          </b>
        )}
      </span>
      <span className="aumento-textos">
        <span className="aumento-nombre">{a.nombre}</span>
        {a.familia && <span className="aumento-familia">{t(`overlay.aumentos.combo.familia.${a.familia}`)}</span>}
        <span className="aumento-etiquetas">
          {a.etiquetas.map((e) => (
            <span key={e} className="aumento-etiqueta">
              {t(`aumentos.etiqueta.${e}`)}
            </span>
          ))}
        </span>
      </span>
    </li>
  );
}

/** Filtra por búsqueda (nombre) y por etiqueta; con campeón elegido, los mejores tiers primero. */
export function filtrarAumentos(lista: AumentoLista[], f: { busqueda: string; rareza: FiltroRareza; etiqueta: string | null }): AumentoLista[] {
  const q = normalizarBusqueda(f.busqueda);
  const orden = (a: AumentoLista) => (a.tier ? 'SABC'.indexOf(a.tier) : 0);
  return lista
    .filter((a) => (f.rareza === 'todas' || a.rareza === f.rareza) && (!f.etiqueta || a.etiquetas.includes(f.etiqueta)) && (!q || normalizarBusqueda(a.nombre).includes(q)))
    .sort((x, y) => orden(x) - orden(y));
}

export function VistaAumentos() {
  const [respuesta, setRespuesta] = useState<Datos | 'cargando' | 'error'>('cargando');
  const [campeon, setCampeon] = useState('');
  const [intento, setIntento] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [rareza, setRareza] = useState<FiltroRareza>('todas');
  const [etiqueta, setEtiqueta] = useState<string | null>(null);
  const busquedaDiferida = useDeferredValue(busqueda);

  useEffect(() => {
    let vigente = true;
    window.coach.aumentos?.(campeon || null).then(
      (r) => vigente && setRespuesta(r.ok ? r : 'error'),
      () => vigente && setRespuesta('error'),
    );
    return () => {
      vigente = false;
    };
  }, [campeon, intento]);

  const datos = typeof respuesta === 'object' ? respuesta : null;
  const etiquetas = useMemo(() => [...new Set((datos?.aumentos ?? []).flatMap((a) => a.etiquetas))].sort((x, y) => t(`aumentos.etiqueta.${x}`).localeCompare(t(`aumentos.etiqueta.${y}`), localeActual())), [datos]);
  const visibles = useMemo(
    () => (datos ? filtrarAumentos(datos.aumentos, { busqueda: busquedaDiferida, rareza, etiqueta }) : []),
    [datos, busquedaDiferida, rareza, etiqueta],
  );

  const cabecera = <CabeceraVista titulo={t('aumentos.titulo')} descripcion={t('aumentos.desc')} />;
  if (respuesta === 'error' || (datos && datos.aumentos.length === 0)) {
    return (
      <div className="vista-aumentos">
        {cabecera}
        <EstadoVacio icono={<Sparkles size={34} />} tono="error" titulo={t('aumentos.errorTitulo')} descripcion={t('aumentos.errorDesc')}>
          <Boton onClick={() => setIntento((n) => n + 1)}>{t('campeones.reintentar')}</Boton>
        </EstadoVacio>
      </div>
    );
  }

  return (
    <div className="vista-aumentos">
      {cabecera}
      <div className="aumentos-barra">
        <label className="aumentos-buscador">
          <Search size={15} aria-hidden="true" />
          <input type="search" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder={t('aumentos.buscar')} aria-label={t('aumentos.buscar')} />
        </label>
        <label className="aumentos-campeon">
          <span>{t('aumentos.campeon')}</span>
          <select value={campeon} onChange={(e) => setCampeon(e.target.value)} aria-label={t('aumentos.campeon')}>
            <option value="">{t('aumentos.ningunCampeon')}</option>
            {(datos?.campeones ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      <Pestanas
        etiqueta={t('aumentos.rareza')}
        activa={rareza}
        alCambiar={(id) => setRareza(id as FiltroRareza)}
        opciones={[{ id: 'todas', texto: t('aumentos.todas') }, ...RAREZAS.map((r) => ({ id: r, texto: t(`overlay.aumentos.rareza.${r}`) }))]}
      />
      <div className="aumentos-chips" role="group" aria-label={t('aumentos.etiquetas')}>
        <button type="button" className={clases('chip', etiqueta === null && 'activo')} onClick={() => setEtiqueta(null)}>
          {t('aumentos.todasEtiquetas')}
        </button>
        {etiquetas.map((e) => (
          <button key={e} type="button" className={clases('chip', etiqueta === e && 'activo')} aria-pressed={etiqueta === e} onClick={() => setEtiqueta(etiqueta === e ? null : e)}>
            {t(`aumentos.etiqueta.${e}`)}
          </button>
        ))}
      </div>

      {!datos ? (
        <Esqueleto alto={160} />
      ) : visibles.length === 0 ? (
        <p className="texto-secundario">{t('aumentos.vacio')}</p>
      ) : (
        RAREZAS.filter((r) => visibles.some((a) => a.rareza === r)).map((r) => (
          <section key={r} className={clases('aumentos-seccion', `rareza-${r}`)} aria-label={t(`overlay.aumentos.rareza.${r}`)}>
            <h2>
              {t(`overlay.aumentos.rareza.${r}`)} <span className="texto-secundario">{t('aumentos.conteo', { n: visibles.filter((a) => a.rareza === r).length })}</span>
            </h2>
            <ul className="aumentos-rejilla">
              {visibles
                .filter((a) => a.rareza === r)
                .map((a) => (
                  <TarjetaAumento key={a.id} a={a} />
                ))}
            </ul>
          </section>
        ))
      )}
      <p className="aumentos-pie texto-secundario">{t(campeon ? 'aumentos.pieCampeon' : 'aumentos.pie')}</p>
    </div>
  );
}

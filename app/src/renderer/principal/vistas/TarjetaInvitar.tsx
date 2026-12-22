import { Check, Copy, Gift } from 'lucide-react';
import { useEffect, useState } from 'react';
import { t } from '../../../shared/i18n';
import type { EstadoInvitacion } from '../../../shared/tiposApp';
import { Aviso, Boton, Tarjeta } from '../../comun/componentes';

/** Texto listo para pegar a un amigo con tu código. */
export const mensajeInvitacion = (codigo: string, premio: number): string => t('invitar.mensaje', { codigo, n: premio });

/** Carga el estado de «Invita a un amigo» (null mientras llega o si no hay servidor). */
export function useInvitacion(): [EstadoInvitacion | null, () => void] {
  const [e, setE] = useState<EstadoInvitacion | null>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    let vivo = true;
    void window.coach.invitacion?.().then((r) => vivo && setE(r), () => undefined);
    return () => {
      vivo = false;
    };
  }, [n]);
  return [e, () => setN((x) => x + 1)];
}

/** Botón que copia la invitación (con tu código) al portapapeles. */
export function BotonInvitar({ inv, variante = 'secundario' }: { inv: EstadoInvitacion; variante?: 'primario' | 'secundario' }) {
  const [copiado, setCopiado] = useState(false);
  const copiar = () => {
    void navigator.clipboard
      .writeText(mensajeInvitacion(inv.codigo, inv.premio))
      .then(() => {
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2500);
      })
      .catch(() => undefined);
  };
  return (
    <Boton variante={variante} onClick={copiar}>
      {copiado ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
      {copiado ? t('invitar.copiado') : t('invitar.copiar')}
    </Boton>
  );
}

/** Tarjeta de la vista Premium: tu código, tu saldo y dónde canjear el de un amigo. */
export function TarjetaInvitar() {
  const [inv, recargar] = useInvitacion();
  const [codigo, setCodigo] = useState('');
  const [resultado, setResultado] = useState<{ ok: boolean; texto: string } | null>(null);
  if (!inv || !window.coach.canjearInvitacion) return null;

  const canjear = async () => {
    const r = await window.coach.canjearInvitacion!(codigo);
    setResultado(r.ok ? { ok: true, texto: t('invitar.ok', { n: r.premio }) } : { ok: false, texto: t(`invitar.error.${r.motivo}`) });
    if (r.ok) {
      setCodigo('');
      recargar();
    }
  };

  return (
    <Tarjeta titulo={t('invitar.titulo')} icono={<Gift size={15} />}>
      <p className="texto-secundario">{t('invitar.desc', { n: inv.premio })}</p>
      <p>
        {t('invitar.tuCodigo')}: <strong className="invitar-codigo">{inv.codigo}</strong>
      </p>
      <p className="texto-secundario">{t('invitar.estado', { invitados: inv.invitados, tope: inv.tope, saldo: inv.saldo })}</p>
      <BotonInvitar inv={inv} variante="primario" />
      {!inv.yaCanjeado && (
        <div className="invitar-canje">
          <label>
            {t('invitar.tengoCodigo')}
            <input
              type="text"
              value={codigo}
              maxLength={20}
              placeholder={t('invitar.placeholder')}
              onChange={(e) => setCodigo(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
          </label>
          <Boton variante="secundario" disabled={codigo.trim().length < 8} onClick={() => void canjear()}>
            {t('invitar.canjear')}
          </Boton>
        </div>
      )}
      {inv.yaCanjeado && !resultado && <p className="texto-secundario">{t('invitar.yaCanjeado')}</p>}
      {resultado && <Aviso tono={resultado.ok ? 'exito' : 'aviso'}>{resultado.texto}</Aviso>}
    </Tarjeta>
  );
}

/** Aviso del análisis: «te queda 1 partida» (o ninguna) con el botón para invitar. null si hay de sobra. */
export function AvisoCuotaBaja() {
  const [restantes, setRestantes] = useState<number | null>(null);
  const [inv] = useInvitacion();
  useEffect(() => {
    let vivo = true;
    void window.coach.cuota?.().then((c) => vivo && setRestantes(c && c.plan === 'gratis' ? c.partidasRestantes : null), () => undefined);
    return () => {
      vivo = false;
    };
  }, []);
  if (!inv || restantes === null || restantes > 1) return null;
  return (
    <Aviso tono="info" accion={<BotonInvitar inv={inv} />}>
      {t(restantes === 1 ? 'cuota.queda1' : 'cuota.sinPartidas', { n: inv.premio })}
    </Aviso>
  );
}

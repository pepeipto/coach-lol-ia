/**
 * Historial de versiones que muestra la vista «Novedades». Debe coincidir con `CHANGELOG.md` en la
 * raíz (lo comprueba test/novedades.test.ts); la primera entrada es siempre la versión de la app.
 */
export interface EntradaNovedades {
  version: string;
  /** AAAA-MM-DD */
  fecha: string;
  puntos: string[];
}

export const NOVEDADES: EntradaNovedades[] = [
  {
    version: '3.27.0',
    fecha: '2026-12-22',
    puntos: [
      'Invita a un amigo: comparte tu código y, cuando tu amigo haga su primer análisis, los dos ganáis 3 partidas con IA de regalo.',
      'Plan Gratis: aviso cuando te queda 1 partida con IA este mes, con botón para copiar tu invitación.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.26.0',
    fecha: '2026-12-18',
    puntos: [
      'Estilo navideño: la web se viste de Navidad y la app estrena la temporada Navidad en los efectos de temporada (apagados por defecto; se encienden en Ajustes).',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.25.0',
    fecha: '2026-12-03',
    puntos: [
      'Tier list en rejilla: los campeones se ven por bandas de tier, con escudos y de un vistazo.',
      'TFT: nuevo planificador de equipo del Set 19 para montar tu composición antes de jugar.',
      'Overlay: la marca de sangre del aviso de gank es más pequeña y translúcida, y en Ajustes eliges entre sangre o niebla.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.24.0',
    fecha: '2026-12-02',
    puntos: [
      'Voz: la voz de más calidad del coach queda completa en los 5 idiomas, con los objetivos, el minuto de la ruta y el aviso de «Tu análisis está listo».',
      'El parche se muestra con el número que ve el jugador (26.x) y avisa cuando un tier tiene pocas partidas y es poco fiable.',
      'Nueva página «Aumentos» de ARAM: Caos, con buscador, rarezas, etiquetas y tier de encaje con tu campeón.',
      'Jungla automática (experimental, viene apagada): marca sola el siguiente campamento de tu ruta al detectar que has limpiado uno.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.23.3',
    fecha: '2026-11-29',
    puntos: [
      'Jungla enemigo: los avisos de kill y de objetivos dicen ahora quién lo hizo de verdad; si el jungla muere, ya no dice que se lleva la kill.',
      'Overlay: el selector de estilos enseña una muestra real, qué cambia y para quién es ideal cada estilo.',
      'Overlay: nueva marca de sangre en el aviso de posible gank, con imágenes propias y sin animaciones en bucle.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.23.2',
    fecha: '2026-11-18',
    puntos: [
      'Overlay: las animaciones duran lo justo y ya no siguen en marcha sin fin, para que el juego no baje de FPS.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.23.1',
    fecha: '2026-11-16',
    puntos: [
      'Overlay: la niebla roja del aviso de gank vuelve a ser solo un borde fino ajustado a los bordes, sin teñir el centro de la pantalla.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.23.0',
    fecha: '2026-11-16',
    puntos: [
      'Overlay: ahora ocupa la pantalla completa y la niebla roja del aviso de gank llega también al borde de abajo.',
      'Licencia: al activar tu clave, si la conexión falla se reintenta sola y no tienes que pegarla dos veces.',
      'Selección de campeón: el bloqueo automático bloquea también el campeón que tengas marcado.',
      'ARAM y ARAM: Caos: ya no te aconseja comprar guardián de visión.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.22.0',
    fecha: '2026-11-14',
    puntos: [
      'Overlay: el humo rojo del aviso de posible gank llega ahora hasta el borde de la pantalla, y ya no sale si el jungla eres tú.',
      'Voz: al decirte que subas la W, ahora dice «uve doble».',
      'Overlay: ya no te pide comprar botas si ya las llevas, también las que regala la runa.',
      'ARAM y ARAM: Caos: el panel de aumentos es más pequeño (solo tier S) y ya no te pide guardianes de control ni baratija.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.21.0',
    fecha: '2026-11-11',
    puntos: [
      'Intro: el emblema de Coach LoL IA sale nítido, con relieve 3D y chispas cuando se enlazan las piezas.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.20.0',
    fecha: '2026-11-10',
    puntos: [
      'Overlay: el aviso de posible gank ahora es un resplandor rojo sangre que respira alrededor de la pantalla, con humo fino pegado a los bordes.',
      'Overlay: la flecha de la habilidad que toca subir es ahora una doble flecha dorada encima del botón de subir.',
      'Overlay: las cajas de frases y avisos del coach son más pequeñas y delgadas.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.19.0',
    fecha: '2026-11-10',
    puntos: [
      'Overlay: al mantener Tab sale arriba la diferencia de oro en objetos de tu equipo y la tuya frente a tu rival de línea (se puede apagar en la vista Overlay).',
      'Overlay: la flecha de la habilidad que toca subir ahora rodea el botón de subir del juego, en lugar de taparlo.',
      'Voz: la voz de más calidad del coach, que solo estaba en español, llega también en inglés, portugués, francés y alemán.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.18.0',
    fecha: '2026-11-10',
    puntos: [
      'Selección de campeón: nueva tarjeta «Tus mains para esta partida» con tus campeones más jugados en el rol y su ventaja (+X %) contra tu rival o en el parche. En Ajustes puedes activar el bloqueo automático: si se acaba el tiempo sin elegir, fija tu main con más ventaja (viene apagado).',
      'Al abrir la app, una intro animada con el emblema de Coach LoL IA (se salta con un clic).',
      'El gráfico de tu partida ahora explica qué enseña, marca en verde/rojo si ibas por encima o por debajo de lo ideal, y pone tus muertes y los objetivos en una línea de tiempo debajo.',
      'Modo enfoque: en Ajustes puedes elegir un solo aspecto (objetivos, visión, farmeo, fase de líneas o morir menos) y la voz solo te hablará de eso. Idea de la comunidad.',
      'Overlay: un borde rojo avisa de un posible gank según el momento de la partida, tus muertes y la ruta estimada del jungla (solo datos oficiales; se puede apagar en Ajustes).',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.17.1',
    fecha: '2026-11-08',
    puntos: [
      'Overlay: si vendes las botas o un objeto de la build, «Siguiente objeto» ya no te lo vuelve a pedir y pasa al siguiente.',
      'Ayuda y la ventana de novedades tienen un botón para unirte a la comunidad en Discord.',
      'Nuevo asistente en Telegram (t.me/coachlolia_bot): pregúntale desde el móvil. Lo tienes en Ayuda y en la web.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.17.0',
    fecha: '2026-11-08',
    puntos: [
      'Temas nuevos: además de Clásico y Sombra, en Ajustes puedes elegir Filo, Hextech, Neón o Cristal, los mismos estilos que el overlay, y cambia el aspecto de toda la app.',
      'Pestaña Campeón: el orden de habilidades se ha renovado, con la prioridad en teclas grandes, el nivel en que cada habilidad llega al máximo, los niveles de la definitiva y una rejilla más clara que cambia con el tema.',
      'Planes: Aliado y Estratega también se pueden pagar al año, y así salen más baratos que mes a mes.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.16.0',
    fecha: '2026-11-08',
    puntos: [
      'Selección de campeón: «Ideas para banear» va de mayor a menor tasa de bloqueo y hay una tarjeta nueva, «Ideas para elegir», hasta que fijas campeón: los counters de tu rival de línea si ya eligió o, si no, los más fuertes de tu rol en el parche.',
      'Coach con IA: el plan Gratis pasa a 3 análisis y 5 preguntas al mes; cuando se acaba tu cuota, el aviso trae un botón para ver los planes o, si ya tienes uno, para cambiarlo o comprar más partidas.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.15.1',
    fecha: '2026-11-06',
    puntos: [
      'Pestaña TFT y chuleta: los nombres de los campeones, rasgos y objetos salen ya en tu idioma (antes algunos aparecían en inglés).',
    ],
  },
  {
    version: '3.15.0',
    fecha: '2026-11-06',
    puntos: [
      'Chuleta de TFT para la partida: en la pestaña TFT elige hasta dos composiciones con «Llevar» y, en la partida de TFT, pulsa Ctrl+Mayús+O para abrir o cerrar un panel con sus campeones, los objetos del portador y la tabla de recetas. Es fija: no cambia con tu tablero, tu tienda ni tus aumentos. Gratis para todos.',
      'Pestaña TFT renovada: retratos de los campeones con el color de su coste, los objetos recomendados debajo de cada uno y los nombres e iconos oficiales en tu idioma (si la descarga falla, se reintenta sola).',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.14.0',
    fecha: '2026-11-05',
    puntos: [
      'Pestaña TFT: la tier list de composiciones del parche (S, A, B y C) calculada con partidas de Maestro en adelante, con sus unidades clave y los objetos del portador; pulsa una unidad para ver sus mejores objetos. Solo para consultar fuera de la partida.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.13.0',
    fecha: '2026-11-05',
    puntos: [
      'Más estrategia por voz: te avisa de la oleada de cañón, de la carrera al nivel dos y del primer gankeo, del hechizo que lleva tu rival de línea, de cómo vas de farmeo y de nivel frente a él, de la inferioridad numérica, de qué objetivo coger si el rival se lleva uno, de qué hacer tras el Barón, el ancestral o un as, de las líneas laterales al final de la partida, del maná bajo y de cuándo pasar a la lente.',
      'Las frases de doble, triple, cuádruple asesinato y pentakill, y otras exclamaciones muy cortas, son ahora frases completas que la voz pronuncia mejor.',
      'Avisa cuando tu rival de línea completa un objeto legendario.',
      'Planes para el coach con IA: Gratis (3 análisis y 20 preguntas al mes), Aliado, Estratega, Mariscal y Leyenda, con más análisis y preguntas. Los análisis son más cortos y directos. Todo lo que te ayuda durante la partida sigue siendo gratis.',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.12.0',
    fecha: '2026-11-04',
    puntos: [
      'Coach de estrategia por voz: te avisa cuando muere tu rival de línea (empuja o vuelve a base), cuando hay ventaja numérica, minuto y medio antes de cada objetivo (vuelve a base o prepáralo según tu rol), de las placas, de la primera torre de tu línea y si te queda poca vida; el tercer dragón se anuncia en una sola frase.',
      'Overlay con cuatro estilos a elegir en la vista Overlay: Filo (el nuevo de Coach LoL IA), Hextech, Neón y Cristal. Los avisos de texto son más claros y lo que dice la voz aparece como subtítulo «Tu coach».',
      'Mejoras hechas en colaboración con IA.',
    ],
  },
  {
    version: '3.11.1',
    fecha: '2026-11-03',
    puntos: [
      'Widget «Siguiente objeto»: si ya llevas unas botas distintas de las de la build, pasa al siguiente objeto en vez de seguir pidiendo las de la build; además es un 20 % más pequeño y va por defecto arriba a la izquierda.',
    ],
  },
  {
    version: '3.11.0',
    fecha: '2026-11-03',
    puntos: [
      'Widget «Siguiente objeto» en el overlay, siempre a la vista: el próximo objeto de tu build con sus componentes (en verde los que ya tienes y, con su precio, los que faltan) y resaltado lo que te conviene comprar ya con tu oro; si no llega para nada, cuánto te falta.',
      'El panel de aumentos de ARAM: Caos es un 20 % más pequeño; Alt+Shift+A lo enseña u oculta y desde la vista Overlay se mueve y escala como los demás widgets.',
    ],
  },
  {
    version: '3.10.0',
    fecha: '2026-10-30',
    puntos: [
      'Pantalla de carga mucho más completa: la skin que ha elegido cada jugador, su emblema de rango, sus hechizos de invocador, el % de daño físico y mágico de cada equipo y un consejo sobre la composición rival que cambia cada pocos segundos.',
      'Si Riot no responde, la tarjeta dice «Rango no disponible» en vez de «Sin clasificar».',
      'Las builds se ponen al día en cuanto el servidor vuelve a tener datos de Riot, sin esperar horas, y la app avisa cuando el servidor no puede consultar a Riot.',
    ],
  },
  {
    version: '3.9.0',
    fecha: '2026-10-25',
    puntos: [
      'Counters: en la selección de campeón, contra quién te cuesta y contra quién te va bien en tu línea, con su % de victorias y partidas, y la lista completa ordenable.',
      'Cuando el rival de tu línea elige, una tarjeta «Contra {rival}» con tu % en ese cruce y la build que mejor le va, lista para importar; si aún no has elegido, las mejores elecciones contra él.',
      'Arena vuelve a tener builds: Riot la ha pasado a una cola nueva (Arena 3x6).',
    ],
  },
  {
    version: '3.8.0',
    fecha: '2026-10-24',
    puntos: [
      '«Todo LoL»: las normales y la clasificatoria Flex con su nombre, y los modos rotativos (URF, Uno para todos…) con su propia build o, mientras no haya datos, la del mapa con un aviso; la voz se adapta a cada modo y el Perfil se filtra por tipo de cola.',
      'Modo streamer: oculta los nombres de los demás jugadores, fuente para OBS con objetivos, aumentos y subtítulos de lo que dice el coach, y el comando !coach listo para el chat.',
      'Barra de objetivos nueva con el arte del juego: retratos del Barón, el Heraldo, las larvas y cada dragón, con marco dorado y anillo de cuenta atrás.',
      'Tarjeta vertical para compartir cada partida (historias de Instagram, TikTok o tu Discord) y «Convertir en mi reto» desde el análisis.',
      'ARAM: Caos y Arena vuelven a tener builds (con la de ARAM mientras falten datos); importación automática de runas activada, ritmo de la voz a elegir, consumo de la app en Ajustes y servidor oficial de Discord.',
    ],
  },
  {
    version: '3.6.0',
    fecha: '2026-10-22',
    puntos: [
      'Arreglo importante: la 3.4.0 y la 3.5.0 no llegaban al servidor (builds, pantalla de carga e IA); vuelve a funcionar todo.',
      'Sigue activa en la bandeja del sistema al cerrar la ventana, puede abrirse con Windows y aparece sola al empezar la selección de campeón.',
      'Nueva entrada «Tu coach», ficha con tu historial al elegir campeón y el análisis con IA dentro de cada partida del Perfil; el reto recomendado sale de tu último análisis.',
      'Perfil por cuenta y gráficas guardadas al terminar cada partida; portada útil sin el cliente abierto.',
      'Más ligera: overlay sin desenfoque, menos peticiones al cliente de LoL y búsqueda del cliente sin PowerShell; icono propio e instalador en 5 idiomas.',
    ],
  },
  {
    version: '3.5.0',
    fecha: '2026-10-22',
    puntos: [
      'Nueva vista Perfil: tu rango con gráfica de PL, tus campeones, tendencias y el historial de partidas con los 10 jugadores, notas de 0 a 100, etiquetas y gráficas de oro, CS y experiencia frente a tu rival.',
      'Retos de práctica (sobrevive, farmea, visión…) con racha y aviso al conseguirlos.',
      '«Tu coach»: un coach personal con IA que conoce tu perfil y te habla al empezar cada partida.',
      'Overlay: inhibidores con su cuenta atrás, oro en objetos frente a tu rival y recordatorio de baratija.',
    ],
  },
  {
    version: '3.4.0',
    fecha: '2026-10-22',
    puntos: [
      'Tier list de aumentos de ARAM: Caos para tu campeón (prismáticos, oro y plata) con los combos que le encajan, en la partida y en la vista Campeón; Alt+Shift+A la muestra u oculta.',
      'El servidor vuelve a reunir partidas de ARAM: Caos y Arena para sus builds.',
    ],
  },
  {
    version: '3.3.0',
    fecha: '2026-10-20',
    puntos: [
      'Análisis con IA al terminar cada partida: lo que hiciste bien, qué mejorar y momentos clave.',
      'Consejos de IA en los momentos muertos (al morir o al volver a la tienda), adaptados a tu partida.',
    ],
  },
  {
    version: '3.2.0',
    fecha: '2026-10-20',
    puntos: [
      'Cumplimiento de la política de Riot: Arena y ARAM: Caos ya no muestran % de victorias de aumentos ni de objetos de Arena; aviso legal oficial en todas las páginas.',
      'La pantalla de carga nunca busca a los jugadores ocultos o anónimos: de ellos solo enseña el campeón.',
    ],
  },
  {
    version: '3.1.0',
    fecha: '2026-10-20',
    puntos: [
      'Pantalla de carga a pantalla completa con tu tarjeta resaltada (se oculta con Espacio) y opción de solo tarjetas o desactivarla.',
      '460 frases de voz con variantes en cada idioma: objetivos, economía, farmeo, visión, peleas, fases de la partida, modos y ánimo, con nivel de detalle y categorías que puedes activar una a una.',
      'Voz natural (neuronal y sin conexión) en los 5 idiomas, mucho menos robótica; se descarga sola en segundo plano (unos 124 MB), nunca durante la selección, la carga ni la partida.',
      'Importar con todas las páginas de runas ocupadas: la app sustituye una (con tu confirmación).',
    ],
  },
  {
    version: '3.0.2',
    fecha: '2026-10-19',
    puntos: [
      'La pantalla de carga vuelve a salir (se quitaba antes de verse).',
      'Flecha de habilidad ajustada con medidas reales del HUD.',
      'El overlay se adapta a pantallas 2K y 4K y ya no tapa el contador de FPS.',
      'Más avisos del jungla enemigo: también cuando ayuda en una kill o se lleva un objetivo o una torre (solo con eventos oficiales del juego).',
    ],
  },
  {
    version: '3.0.1',
    fecha: '2026-10-19',
    puntos: [
      'Sin avisos emergentes en pantalla por defecto: la voz sigue avisando y los puedes volver a activar en la vista Overlay.',
      'Flecha pequeña estilo Blitz encima de la habilidad que toca subir, solo cuando tienes un punto por gastar, colocada según la escala del HUD de tu LoL.',
      'Runas seleccionables: varias páginas de runas por campeón y rol, con su % de victorias y partidas; la que elijas es la que se importa.',
      'Interfaz con un toque más sombrío y nuevo tema «Sombra» en Ajustes.',
    ],
  },
  {
    version: '3.0.0',
    fecha: '2026-10-19',
    puntos: [
      'Overlay nuevo, hecho de widgets que puedes mover, escalar y activar por separado: barra de objetivos arriba (con el tipo del próximo dragón), flecha grande sobre la habilidad que toca subir, rendimiento con tu CS y tu KDA frente a la media del campeón en su rol (la media aparece cuando se reúnen suficientes partidas nuevas), aviso de compra y avisos.',
      'Temporizadores de jungla manuales y opcionales, apagados por defecto: marcas con un clic o una tecla cuándo limpias un campamento de tu lado o un Escarabajo, y la app cuenta su reaparición.',
      'Temporizadores de jungla sobre el minimapa, estilo Riot, con atajo Alt+Mayús+L para mostrarlos u ocultarlos.',
      'Mucha más voz, de una frase en una y la más urgente primero: objetivos, compras, habilidades, CS, visión, fases de la partida y jungla. En la vista Overlay eliges la voz, el volumen y qué avisos quieres oír.',
      'Pantalla de carga con los dos equipos: rango oficial, maestría y victorias del campeón en su rol de cada jugador, con etiquetas solo positivas o neutras.',
      'Más builds: ahora se publican desde 10 partidas y las que salen de pocas partidas llevan la insignia «Datos limitados».',
      'Apartado «Campeones»: tier list de todos los campeones por rol (S, A, B y C según victorias y uso), con búsqueda, orden y la build completa de cada uno.',
      'Modos ARAM, ARAM: Caos y Arena con sus propias builds y tier list (en ARAM: Caos y Arena, también con aumentos), un selector de modo en «Campeones» y un overlay que en cada modo enseña solo lo que tiene sentido.',
      'Avisos del jungla enemigo por el registro de muertes y su ruta habitual (estimación). La ruta es opcional, viene apagada y aparece cuando se reúnen suficientes partidas nuevas.',
      'Bienvenida la primera vez que abres la app: modo Sin bordes, cómo se importa y el overlay con Ctrl+Mayús+O.',
      'Vista «Novedades» en la barra lateral, y un resumen de cada versión nueva la primera vez que la abres.',
      'La app, en 5 idiomas: español, inglés, portugués (Brasil), francés y alemán.',
      'Se actualiza sola: al abrirla descarga la última versión, la instala y se vuelve a abrir (nunca en medio de una partida: espera a que termine).',
    ],
  },
  {
    version: '2.1.0',
    fecha: '2026-10-19',
    puntos: [
      'Todo es gratis para todos, también el coach en partida (overlay y voz).',
      'Premium queda desactivado, y la barra lateral ofrece «Apoya el proyecto» para quien quiera ayudar.',
      'La web se actualiza con el modelo gratuito y una página para apoyar el proyecto.',
    ],
  },
  {
    version: '2.0.1',
    fecha: '2026-10-19',
    puntos: ['El correo de soporte pasa a ser support@coachlolia.com.'],
  },
  {
    version: '2.0.0',
    fecha: '2026-10-19',
    puntos: [
      'Interfaz nueva: ventana propia con barra lateral y las vistas Campeón, Overlay, Ajustes y Ayuda.',
      'Tres opciones de build por campeón y rol, según el núcleo de objetos más jugado.',
      'Asistente de soporte con IA en la vista «Ayuda» y en la web.',
      'Overlay rediseñado, con próxima habilidad y temporizadores de objetivos.',
      'Página web propia en www.coachlolia.com.',
      'Premium con prueba gratuita de 24 horas (suscripción de pago opcional); desde 2.1.0 está desactivado y todo es gratis.',
    ],
  },
  {
    version: '1.0.0',
    fecha: '2026-10-18',
    puntos: [
      'Primera versión: builds de Esmeralda o superior en EUW, LAN y LAS con runas, hechizos, orden de habilidades y objetos, calculadas por nuestro servidor con la API oficial de Riot.',
      'Importación de runas, hechizos y conjunto de objetos al cliente de League of Legends, a mano o de forma automática.',
      'Overlay básico durante la partida con consejos en español, voz y tecla rápida Ctrl+Mayús+O.',
      'Instalador para Windows con actualizaciones automáticas.',
    ],
  },
];

export const VERSION_ACTUAL = NOVEDADES[0].version;

/** Qué enseñar al abrir la app, según lo que ya vio el usuario. */
export type Arranque = 'bienvenida' | 'novedades' | 'nada';

export function queMostrar(vistos: { bienvenidaVista?: boolean; ultimaVersionVista?: string | null }, version = VERSION_ACTUAL): Arranque {
  if (!vistos.bienvenidaVista) return 'bienvenida';
  return vistos.ultimaVersionVista === version ? 'nada' : 'novedades';
}

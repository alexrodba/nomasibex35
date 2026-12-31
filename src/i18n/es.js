const es = {
  ogLocale: 'es_ES',
  short: 'ES',
  switchTo: 'Català',
  slugs: {
    directory: 'empresas',
    cookies: 'cookies',
    about: 'sobre',
    legal: 'aviso-legal',
    transparency: 'transparencia',
  },
  nav: {
    home: 'Inicio',
    directory: 'Todas las empresas',
    about: 'Sobre el proyecto',
    menu: 'Menú',
    close: 'Cerrar',
    languageLabel: 'Idioma',
    skipToContent: 'Saltar al contenido',
  },
  home: {
    title: 'No más IBEX 35',
    subtitle:
      'Un sitio web responsable donde encontrarás alternativas más éticas a las empresas del IBEX 35',
    start: 'Empezar',
    allHeading: 'Todas las empresas',
    allText:
      'Con el siguiente enlace podrás ver todas las empresas en una sola página. Este listado se actualiza constantemente.',
    allButton: 'Ver todas las empresas',
  },
  sector: {
    ibexList: 'Las empresas de este sector listadas en el IBEX 35 son:',
    alternatives: 'Las alternativas que proponemos:',
    wipTitle: 'Sección en construcción',
    wipText:
      'Todavía no tenemos alternativas verificadas para este sector. Si conoces una empresa que encaje, propónla y la revisaremos.',
    suggest: 'Sugerir una empresa',
    signup: 'Date de alta',
    affiliate: 'enlace de afiliado',
    affiliateTitle:
      'Si contratas a través de este enlace, No Más IBEX 35 recibe una comisión, pero a ti no te cuesta ni un céntimo más.',
    ownedBy: 'Propiedad de',
    hq: 'Sede',
    verified: 'Revisado',
    warning: 'Atención',
    photo: 'Foto',
    tagsLabel: 'Etiquetas',
    disclaimer:
      'La información de cada empresa sale de fuentes públicas y se revisó en la fecha indicada en su ficha. Puede haber cambiado: compruébala en la web de la empresa antes de contratar. Esto no es asesoramiento financiero ni legal.',
  },
  tags: {
    cooperativa: 'Cooperativa',
    bcorp: 'B Corp',
    renovable: '100% renovable',
    'banca-etica': 'Banca ética',
    mutua: 'Mutua',
    local: 'Empresa local',
    multinacional: 'Multinacional',
    afiliado: 'Enlace de afiliado',
    publica: 'Empresa pública',
  },
  directory: {
    title: 'Todas las empresas',
    banner: 'Todas las alternativas, sector por sector',
    intro:
      'Cada empresa lleva etiquetas para que juzgues por ti mismo: cooperativa, banca ética, renovable, local o multinacional. Las que tienen enlace de afiliado lo indican.',
    filter: 'Filtrar por etiqueta',
    all: 'Todas',
    none: 'Ninguna empresa con esa etiqueta.',
  },
  footer: {
    text: 'No Más IBEX 35 es un proyecto sin ánimo de lucro y de código abierto. Algunos de los enlaces a las empresas alternativas son de afiliación y algún día, quizá, si Dios quiere (porque de momento no), generarán unos ingresos para No Más IBEX 35. Usaremos esos ingresos para cubrir los gastos básicos de este sitio web y reinvertirlos en publicidad para llegar a más gente.',
    suggest: 'Sugerir una empresa',
    code: 'Código en GitHub',
    design: 'Diseño',
  },
  consent: {
    text: 'Usamos Cloudflare Web Analytics, que no instala cookies, para saber qué secciones se visitan más. Solo se activa si aceptas.',
    more: 'Más información',
    accept: 'Aceptar',
    reject: 'Rechazar',
    label: 'Aviso de cookies',
  },
  cookies: {
    title: 'Política de cookies',
    description: 'Cómo mide las visitas No Más IBEX 35, sin cookies, y cómo cambiar tu elección.',
    p1: 'Este sitio no usa cookies. Si aceptas el aviso que aparece en tu primera visita, cargamos Cloudflare Web Analytics para contar visitas de forma agregada. Tu navegador envía a Cloudflare la página que visitas, la página de la que vienes, datos técnicos del navegador y del sistema operativo y tiempos de carga; como en cualquier conexión, Cloudflare recibe también tu dirección IP. Según Cloudflare, el servicio no usa cookies ni almacenamiento local y no identifica a los visitantes. Cloudflare es una empresa de Estados Unidos y puede tratar los datos fuera de la Unión Europea. Si lo rechazas, no se carga nada de Cloudflare.',
    p2: 'Tu elección se guarda en el almacenamiento local de tu navegador para no volver a preguntarte. Puedes cambiarla aquí:',
    withdraw: 'Retirar el consentimiento',
    askAgain: 'Volver a preguntar',
    p3: 'Antes usábamos Google Analytics. Si nos visitaste entonces, al volver a entrar borramos de tu navegador sus cookies (_ga y _ga_*) y la elección que guardaste sobre ellas.',
    p4: 'Los enlaces a empresas externas pueden llevar parámetros de afiliación; al hacer clic sales de este sitio y se aplican las políticas de la empresa de destino.',
  },
  notFound: {
    title: 'Página no encontrada',
    text: 'Esta página no existe (de momento).',
    back: 'Volver al inicio',
  },
  seo: {
    description:
      'Alternativas éticas, cooperativas y locales a las empresas del IBEX 35: energía, banca, telefonía, vivienda, seguros, consumo y turismo.',
    sectorTitle: (name) => `Alternativas al IBEX 35: ${name}`,
    sectorDescription: (name) =>
      `Empresas del IBEX 35 en ${name.toLowerCase()} y las alternativas que proponemos.`,
  },
}

export default es

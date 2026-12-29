// Textos de las tarjetas de producto, resumidos de la información que entregó Imperquimia.

export interface Producto {
  nombre: string;
  tipo: string;
  queEs: string;
  uso: string;
  /** Las secciones sin información no se muestran */
  funciona?: string;
  ventajas?: string[];
  presentaciones?: string;
  /** Ruta de la foto del envase en public/. Sin ella, la tarjeta deja su lugar. */
  foto?: string;
  /** Página del producto en la tienda */
  enlace: string;
}

const TIENDA = 'https://imperquimia.mx/';

export const PRODUCTOS = {
  bio: {
    nombre: 'Espacios Bio',
    tipo: 'Pintura ecológica',
    queEs: 'Pintura ambientalmente responsable a base de resinas acrílicas de alto desempeño, para decorar y proteger muros en interiores y exteriores.',
    uso: 'Como pintura sobre yeso, cemento, concreto y aplanados, entre otros.',
    funciona: 'Al secar deja un acabado mate decorativo con buen poder cubriente. Es 100% acrílica, por lo que resiste el agua y la intemperie.',
    ventajas: ['No amarillea y retiene muy bien el color', 'No salpica mientras se aplica', 'Cubre más área por litro', 'Excelente adherencia'],
    foto: '/productos/bio.webp',
    enlace: `${TIENDA}products/pintura-ecologica-espacios-bio`,
  },
  antibacterial: {
    nombre: 'Espacios Poder Antibacterial',
    tipo: 'Pintura vinil acrílica para muros',
    queEs: 'Pintura en emulsión acuosa a base de resinas vinil acrílicas, lavable y con buen poder cubriente.',
    uso: 'Como recubrimiento decorativo en interiores y exteriores, sobre yeso, cemento, concreto y aplanados. Deja un acabado mate.',
    funciona: 'Contiene un aditivo que no permite el crecimiento de bacterias en la película seca. Su actividad se sustenta en un estudio del Instituto Politécnico Nacional (método JIS Z 2801:2010, informe LIAT 1201-20).',
    ventajas: ['Resiste el lavado', 'Resiste la formación de algas y hongos', 'Secado rápido y buena retención de color', 'Gran variedad de colores'],
    presentaciones: '4 y 19 litros',
    foto: '/productos/antibacterial.webp',
    enlace: `${TIENDA}products/pintura-vinil-acrilica-para-muros-espacios-poder-antibacterial-blanco-19-l`,
  },
  antiviral: {
    nombre: 'Espacios Poder Antiviral Antibacterial',
    tipo: 'Pintura vinil acrílica para muros',
    queEs: 'Pintura en emulsión acuosa a base de resinas vinil acrílicas, lavable, cubriente y de larga duración.',
    uso: 'Como recubrimiento decorativo en interiores y exteriores, sobre yeso, cemento, concreto y aplanados. Deja un acabado mate.',
    funciona: 'Su aditivo nanotecnológico ayuda a inactivar el virus SARS-CoV-2 en 10 minutos después del contacto con la superficie, según un estudio del laboratorio ONSITE (informe 221588). Tampoco permite el crecimiento de bacterias en la película seca.',
    ventajas: ['Resiste el lavado', 'Resiste la formación de algas y hongos', 'Sin vapores tóxicos ni olores desagradables', 'Secado rápido y buena retención de color'],
    presentaciones: '4 litros',
    foto: '/productos/antiviral.webp',
    enlace: `${TIENDA}products/pintura-acrilica-para-muros-espacios-poder-antiviral-antibacterial-blanco-4-l`,
  },
  luminox: {
    nombre: 'Espacios Luminox',
    tipo: 'Pintura vinil acrílica para muros',
    queEs: 'Pintura en base acuosa a base de resinas vinil acrílicas, de textura sedosa y larga duración.',
    uso: 'Como pintura de alta calidad en interiores y exteriores, sobre yeso, cemento, concreto y aplanados.',
    funciona: 'Sus resinas y pigmentos forman una película satinada, flexible y lavable, que mantiene su elasticidad y colores brillantes durante muchos años.',
    ventajas: ['Alta resistencia al lavado', 'Alto poder cubriente', 'Secado rápido y buena retención de color', 'Sin vapores tóxicos ni olores desagradables'],
    presentaciones: '1 y 19 litros',
    foto: '/productos/luminox.webp',
    enlace: `${TIENDA}products/pintura-vinil-acrilica-para-muros-espacios-luminox-blanco-19-l`,
  },
  alebrije: {
    nombre: 'Espacios Alebrije',
    tipo: 'Pintura vinil acrílica para interiores',
    queEs: 'Pintura económica en base acuosa, formulada con resinas vinil acrílicas.',
    uso: 'En muros interiores de yeso, cemento, concreto y aplanados. Se recomienda para primeras manos o trabajos muy económicos.',
    funciona: 'Mientras está húmeda se transparenta; desarrolla su poder cubriente al secar por completo y deja un acabado mate.',
    ventajas: ['Bajo precio', 'Se diluye con agua', 'Secado rápido', 'Amplia gama de colores', 'Sin vapores tóxicos ni olores desagradables'],
    foto: '/productos/alebrije.webp',
    enlace: `${TIENDA}products/pintura-vinil-acrilica-para-muros-espacios-alebrije-blanco-19-l`,
  },
  imperpinta: {
    nombre: 'Espacios Imperpinta',
    tipo: 'Pintura impermeabilizante para muros',
    queEs: 'Recubrimiento elastomérico a base de hule sintético, de larga duración y acabado semi satinado.',
    uso: 'Para impermeabilizar, decorar y proteger muros, incluso en época de lluvias. También funciona en interiores y para pintar otros sistemas de impermeabilización.',
    funciona: 'Su película microporosa deja que el muro "respire": la humedad atrapada sale como vapor y se evitan ampollas. Su elongación sella pequeñas grietas que no sean provocadas por movimientos.',
    ventajas: ['Sumamente lavable', 'Cubre desde la primera mano', 'Se aplica en superficies ligeramente húmedas', 'Disponible en todos los tonos de igualación Espacios'],
    presentaciones: '1, 4, 19 y 200 litros',
    foto: '/productos/imperpinta.webp',
    enlace: `${TIENDA}products/pintura-impermeabilizante-para-muros-espacios-imperpinta-blanco-19-l`,
  },
  textura: {
    nombre: 'Espacios Textura Fino Residencial',
    tipo: 'Recubrimiento texturizable impermeable',
    queEs: 'Recubrimiento denso y viscoso a base de resinas sintéticas flexibilizadas y pigmentos de alta calidad, para exteriores.',
    uso: 'Para decorar y proteger muros y fachadas en casas, escuelas, hospitales, hoteles, edificios y centros comerciales.',
    funciona: 'Se adhiere a superficies húmedas o secas y se le da textura con rodillo, tiroleta, llana o cepillo. Queda duro y flexible a la vez, y repele el agua.',
    ventajas: ['No se agrieta ni se desprende', 'Color integral, listo para usarse', 'Aséptico y lavable', 'Sin solventes tóxicos ni inflamables'],
    presentaciones: '30 kg',
    foto: '/productos/textura.webp',
    enlace: `${TIENDA}products/recubrimiento-acrilico-impermeable-texturizable-espacios-textura-fino-residencial-blanco-30-kg`,
  },
  antisalitre: {
    nombre: 'Espacios Primario Antisalitre',
    tipo: 'Sellador antisalitre y antihumedad',
    queEs: 'Resina acuosa de color blanco que se vuelve transparente al secar.',
    uso: 'Para sellar y proteger de la humedad muros de concreto, block o ladrillo antes del acabado. No se recomienda a la intemperie sin otro recubrimiento encima.',
    funciona: 'Penetra en la superficie y forma una película que actúa como barrera impermeable: se opone al paso de la humedad y evita la formación de salitre.',
    ventajas: ['Aumenta el rendimiento de la pintura', 'Aplicación directa con brocha o rodillo', 'Para interiores y exteriores', 'Resiste la eflorescencia en ladrillos'],
    presentaciones: '4 y 19 litros',
    foto: '/productos/antisalitre.webp',
    enlace: `${TIENDA}products/primario-antisalitre-antihumedad-y-antihongos-espacios-sellador-antisalitre-transparente-19-l`,
  },
  sellavin: {
    nombre: 'Espacios Sellavin Concentrado 10x2',
    tipo: 'Sellador para superficies porosas',
    queEs: 'Sellador transparente que se aplica antes de pinturas acrílicas o pastas texturizables.',
    uso: 'Para sellar yeso, aplanados, tabiques y todo tipo de materiales porosos. No se recomienda a la intemperie sin otro recubrimiento encima.',
    funciona: 'Penetra en la superficie y forma una película incolora que la sella, con lo que aumenta el rendimiento de la pintura que se aplica después.',
    ventajas: ['Buen poder de penetración', 'Película incolora', 'Aumenta significativamente el rendimiento de la pintura'],
    presentaciones: '19 litros',
    foto: '/productos/sellavin.webp',
    enlace: `${TIENDA}products/sellador-para-superficies-porosas-espacios-sellavin-concentrado-transparente-19-l`,
  },
  resanador: {
    nombre: 'Espacios Resanador Ultraligero',
    tipo: 'Resanador para muros',
    queEs: 'Resanador de base acrílica, ideal para restaurar muros de yeso, paneles de yeso y madera en interiores y exteriores.',
    uso: 'Para rellenar grietas, despostilladuras y orificios de tornillos y clavos en muros y paneles.',
    funciona: 'Rellena la mayoría de los huecos y grietas con una sola aplicación, ya que no se contrae ni se agrieta al secar.',
    ventajas: ['Secado rápido', 'Muy fácil aplicación', 'No pierde su volumen', 'No se desmorona'],
    presentaciones: '240 y 950 ml',
    foto: '/productos/resanador.webp',
    enlace: `${TIENDA}products/resanador-para-restaurar-muros-espacios-resanador-ultraligero-blanco-950-ml`,
  },
  elaston: {
    nombre: 'Elaston 8',
    tipo: 'Impermeabilizante acrílico',
    queEs: 'Impermeabilizante acrílico elasto-reflectivo de alto desempeño, con elongación superior al 300%.',
    uso: 'Para impermeabilizar techos de casas, edificios, hoteles, fábricas y bodegas, y para renovar sistemas antiguos. También protege muros y fachadas.',
    funciona: 'Su resina "All Terrain" soporta encharcamientos y conserva color y reflectividad por años. En blanco refleja el 80% de los rayos infrarrojos del sol, lo que ayuda a mantener la casa más fresca.',
    ventajas: ['Gran resistencia al intemperismo', 'Se adhiere a superficies secas o ligeramente húmedas', 'Aplicación rápida y sencilla', 'Sin solventes tóxicos ni inflamables'],
    presentaciones: '19 litros',
    foto: '/productos/elaston.webp',
    enlace: `${TIENDA}products/impermeabilizante-acrilico-elaston-8-a-os-rojo-19-l`,
  },
  // Faltan su foto, cómo funciona y su página en la tienda
  impersatin: {
    nombre: 'Impersatin Protect',
    tipo: 'Impermeabilizante terracota',
    queEs: 'Impermeabilizante de color rojo terracota, con propiedades de elasticidad, reflectividad y resistencia al intemperismo.',
    uso: 'Para impermeabilizar y proteger la azotea.',
    presentaciones: '19 litros',
    enlace: TIENDA,
  },
} satisfies Record<string, Producto>;

export type ClaveProducto = keyof typeof PRODUCTOS;

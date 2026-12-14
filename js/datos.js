/*
 * datos.js
 * Datos que usa la aplicación: etapas de la ruta, puntos de servicio,
 * lista de verificación y recomendaciones.
 *
 * IMPORTANTE: son datos REFERENCIALES preparados para el proyecto académico.
 * Las fechas, distancias, horarios y ubicaciones son aproximados y deben
 * verificarse con la información oficial que se publica cada año.
 */

// Coordenadas aproximadas (latitud, longitud) de los lugares principales
const LUGARES = {
  elCisne:   [-3.8506, -79.4256],
  sanPedro:  [-3.9165, -79.3855],
  catamayo:  [-3.9868, -79.3573],
  laCola:    [-3.9907, -79.2640],
  loja:      [-3.9963, -79.2012]
};

// Etapas de la romería, en orden
const ETAPAS = [
  {
    id: 1,
    desde: "Santuario de El Cisne",
    hasta: "San Pedro de la Bendición",
    fecha: "17 de agosto",
    distanciaKm: 20,
    dificultad: "media",
    inicio: LUGARES.elCisne,
    fin: LUGARES.sanPedro,
    descripcion: "Salida de madrugada desde el santuario. Camino de tierra y asfalto con subidas y bajadas suaves."
  },
  {
    id: 2,
    desde: "San Pedro de la Bendición",
    hasta: "Catamayo",
    fecha: "18 de agosto",
    distanciaKm: 17,
    dificultad: "baja",
    inicio: LUGARES.sanPedro,
    fin: LUGARES.catamayo,
    descripcion: "Tramo mayormente de bajada hacia el valle. Hace mucho calor al mediodía: hidrátate con frecuencia."
  },
  {
    id: 3,
    desde: "Catamayo",
    hasta: "La Cola (Villonaco)",
    fecha: "19 de agosto",
    distanciaKm: 16,
    dificultad: "alta",
    inicio: LUGARES.catamayo,
    fin: LUGARES.laCola,
    descripcion: "La subida más exigente de la ruta. Al ganar altura baja la temperatura y suele haber viento."
  },
  {
    id: 4,
    desde: "La Cola (Villonaco)",
    hasta: "Catedral de Loja",
    fecha: "20 de agosto",
    distanciaKm: 17,
    dificultad: "media",
    inicio: LUGARES.laCola,
    fin: LUGARES.loja,
    descripcion: "Descenso hacia la ciudad y llegada de la imagen a la Catedral, en el centro de Loja."
  }
];

// Tipos de punto de servicio: nombre visible y color en el mapa
const TIPOS_SERVICIO = {
  hidratacion: { nombre: "Hidratación", color: "#2b7bb9" },
  medico:      { nombre: "Atención médica", color: "#c0392b" },
  descanso:    { nombre: "Descanso", color: "#2e8b57" },
  banos:       { nombre: "Baños", color: "#7d5ba6" }
};

// Puntos de servicio. "km" es la distancia desde El Cisne.
const SERVICIOS = [
  { id: 1,  nombre: "Carpa de primeros auxilios del santuario", tipo: "medico",      etapa: 1, km: 0,  horario: "Desde las 03:00", descripcion: "Atención de primeros auxilios antes de la salida." },
  { id: 2,  nombre: "Hidratación salida del santuario",         tipo: "hidratacion", etapa: 1, km: 1,  horario: "03:00 - 09:00",   descripcion: "Entrega de agua y bebidas hidratantes." },
  { id: 3,  nombre: "Hidratación km 8",                         tipo: "hidratacion", etapa: 1, km: 8,  horario: "05:00 - 13:00",   descripcion: "Agua y frutas para los peregrinos." },
  { id: 4,  nombre: "Zona de descanso km 12",                   tipo: "descanso",    etapa: 1, km: 12, horario: "Todo el día",     descripcion: "Espacio con sombra para descansar y estirar." },
  { id: 5,  nombre: "Puesto médico San Pedro de la Bendición",  tipo: "medico",      etapa: 1, km: 20, horario: "24 horas",        descripcion: "Curación de ampollas, control de presión y primeros auxilios." },
  { id: 6,  nombre: "Baños San Pedro de la Bendición",          tipo: "banos",       etapa: 1, km: 20, horario: "Todo el día",     descripcion: "Baños públicos cerca de la iglesia." },
  { id: 7,  nombre: "Hidratación km 27",                        tipo: "hidratacion", etapa: 2, km: 27, horario: "06:00 - 15:00",   descripcion: "Agua y bebidas hidratantes. Tramo caluroso." },
  { id: 8,  nombre: "Zona de sombra km 31",                     tipo: "descanso",    etapa: 2, km: 31, horario: "Todo el día",     descripcion: "Carpas con sombra para protegerse del sol." },
  { id: 9,  nombre: "Centro de salud de Catamayo",              tipo: "medico",      etapa: 2, km: 37, horario: "24 horas",        descripcion: "Atención médica y casos que necesitan traslado." },
  { id: 10, nombre: "Baños parque central de Catamayo",         tipo: "banos",       etapa: 2, km: 37, horario: "Todo el día",     descripcion: "Baños públicos y lavamanos." },
  { id: 11, nombre: "Hidratación inicio de la subida",          tipo: "hidratacion", etapa: 3, km: 41, horario: "04:00 - 14:00",   descripcion: "Último punto fuerte de agua antes de la subida." },
  { id: 12, nombre: "Primeros auxilios km 47",                  tipo: "medico",      etapa: 3, km: 47, horario: "04:00 - 18:00",   descripcion: "Atención por cansancio, calambres o mareo." },
  { id: 13, nombre: "Hidratación La Cola",                      tipo: "hidratacion", etapa: 3, km: 53, horario: "06:00 - 20:00",   descripcion: "Agua y bebidas calientes al llegar a la cima." },
  { id: 14, nombre: "Descanso mirador del Villonaco",           tipo: "descanso",    etapa: 3, km: 53, horario: "Todo el día",     descripcion: "Punto de descanso con vista al valle. Hace frío: abrígate." },
  { id: 15, nombre: "Hidratación km 60",                        tipo: "hidratacion", etapa: 4, km: 60, horario: "05:00 - 13:00",   descripcion: "Agua y frutas en el descenso." },
  { id: 16, nombre: "Carpa médica entrada a Loja",              tipo: "medico",      etapa: 4, km: 66, horario: "05:00 - 16:00",   descripcion: "Primeros auxilios antes de entrar a la ciudad." },
  { id: 17, nombre: "Baños y descanso parque central de Loja",  tipo: "banos",       etapa: 4, km: 70, horario: "Todo el día",     descripcion: "Punto de llegada frente a la Catedral." }
];

// Lista de verificación: lo que conviene llevar
const CHECKLIST = [
  { id: "agua",      texto: "Al menos 2 litros de agua" },
  { id: "zapatos",   texto: "Zapatos cómodos y ya usados (no nuevos)" },
  { id: "sol",       texto: "Protector solar, gorra o sombrero" },
  { id: "abrigo",    texto: "Abrigo o poncho para la madrugada y la subida" },
  { id: "lluvia",    texto: "Impermeable o funda plástica" },
  { id: "linterna",  texto: "Linterna o luz del celular" },
  { id: "celular",   texto: "Celular cargado y batería externa" },
  { id: "cedula",    texto: "Cédula de identidad" },
  { id: "medicinas", texto: "Medicinas personales" },
  { id: "curitas",   texto: "Curitas y algo para las ampollas" },
  { id: "comida",    texto: "Alimentos ligeros (frutas, galletas, frutos secos)" },
  { id: "dinero",    texto: "Dinero en efectivo y en sencillo" }
];

// Recomendaciones agrupadas por momento
const RECOMENDACIONES = [
  {
    momento: "Antes de salir",
    consejos: [
      "Camina distancias largas las semanas previas para acostumbrar el cuerpo.",
      "Duerme bien la noche anterior y desayuna algo ligero.",
      "Si tienes alguna enfermedad, consulta a tu médico antes de caminar.",
      "Avisa a tu familia la ruta y la hora a la que piensas llegar."
    ]
  },
  {
    momento: "Durante la caminata",
    consejos: [
      "Toma agua a sorbos cada 20 o 30 minutos, aunque no tengas sed.",
      "Camina a tu ritmo: no intentes seguir a grupos más rápidos.",
      "Descansa unos minutos cada 5 km y estira las piernas.",
      "Si sientes mareo, dolor de pecho o calambres fuertes, busca el puesto médico más cercano.",
      "No dejes basura en el camino: guárdala hasta encontrar un tacho."
    ]
  },
  {
    momento: "Al llegar",
    consejos: [
      "Hidrátate y come algo con sal para recuperar energía.",
      "Revisa tus pies y cura las ampollas para evitar infecciones.",
      "Ponte ropa seca y abrígate, especialmente en la noche.",
      "Acuerda con tu grupo un punto de encuentro por si se separan."
    ]
  }
];

// Valores que usa el planificador de caminata
const CONFIG = {
  descansoCadaKm: 5,        // se recomienda un descanso cada 5 km
  minutosPorDescanso: 15,   // duración de cada descanso
  litrosPorHora: 0.5,       // agua recomendada por hora caminando
  horaNocturna: 18 * 60 + 30 // desde las 18:30 se considera de noche
};

"use strict";

// cálculos (no tocan la página)

const MINUTOS_POR_DIA = 24 * 60;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// distancia total de las etapas (km)
const calcularDistanciaTotal = (etapas) =>
  etapas.reduce((suma, etapa) => suma + etapa.distanciaKm, 0);

// km donde empieza una etapa
const kmInicioDeEtapa = (etapas, idEtapa) =>
  calcularDistanciaTotal(etapas.filter((etapa) => etapa.id < idEtapa));

// "HH:MM" -> minutos desde la medianoche
const horaAMinutos = (texto) => {
  const [horas, minutos] = texto.split(":").map(Number);
  return horas * 60 + minutos;
};

// minutos -> "HH:MM" (si pasa de medianoche, vuelve a empezar)
function minutosAHora(minutos) {
  let total = Math.round(minutos);
  while (total >= MINUTOS_POR_DIA) {
    total -= MINUTOS_POR_DIA;
  }
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return `${String(horas).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

// ej: 5 h 20 min
function formatearDuracion(minutos) {
  const total = Math.round(minutos);
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  if (horas === 0) return `${resto} min`;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

// ej: 2,5 L
const formatearLitros = (litros) => `${String(litros).replace(".", ",")} L`;

// en subida se camina más lento
function factorDificultad(dificultad) {
  switch (dificultad) {
    case "alta":  return 1.3;
    case "media": return 1.1;
    default:      return 1.0;
  }
}

// descansos en el camino (sin contar la llegada)
function contarDescansos(distanciaKm, cadaKm) {
  let descansos = 0;
  for (let km = cadaKm; km < distanciaKm; km += cadaKm) {
    descansos++;
  }
  return descansos;
}

// tiempo, llegada y agua de una etapa
function calcularEtapa(etapa, ritmoKmH, horaSalidaMin) {
  const minutosCaminando = (etapa.distanciaKm / ritmoKmH) * 60 * factorDificultad(etapa.dificultad);
  const descansos = contarDescansos(etapa.distanciaKm, CONFIG.descansoCadaKm);
  const minutosTotales = minutosCaminando + descansos * CONFIG.minutosPorDescanso;
  const horaLlegada = horaSalidaMin + minutosTotales;

  let litros = (minutosCaminando / 60) * CONFIG.litrosPorHora;
  if (etapa.dificultad === "alta") {
    litros += CONFIG.litrosExtraSubida;
  }
  litros = Math.ceil(litros * 2) / 2; // redondear a 0,5

  const horaDelDia = horaLlegada % MINUTOS_POR_DIA;
  const llegaDeNoche = horaLlegada >= MINUTOS_POR_DIA || horaDelDia >= CONFIG.horaNocturna;

  return { etapa, minutosTotales, descansos, horaLlegada, litros, llegaDeNoche };
}

// plan desde la etapa elegida hasta Loja
const calcularPlan = (etapas, idEtapaInicial, ritmoKmH, horaSalidaMin) =>
  etapas
    .filter((etapa) => etapa.id >= idEtapaInicial)
    .map((etapa) => calcularEtapa(etapa, ritmoKmH, horaSalidaMin));

// totales del plan
const resumirPlan = (plan) => ({
  km: plan.reduce((suma, paso) => suma + paso.etapa.distanciaKm, 0),
  minutos: plan.reduce((suma, paso) => suma + paso.minutosTotales, 0),
  litros: plan.reduce((suma, paso) => suma + paso.litros, 0),
  llegadasNocturnas: plan.filter((paso) => paso.llegaDeNoche).length
});

// avisos según el resultado del plan
function generarAvisos(plan, ritmoKmH) {
  const avisos = [];
  const limiteMinutos = CONFIG.horasMaximasPorEtapa * 60;

  plan.forEach((paso) => {
    if (paso.llegaDeNoche) {
      avisos.push(`En la etapa ${paso.etapa.id} llegarías de noche: lleva linterna y abrigo, o sal más temprano.`);
    }
    if (paso.minutosTotales > limiteMinutos) {
      avisos.push(`La etapa ${paso.etapa.id} te tomaría más de ${CONFIG.horasMaximasPorEtapa} horas: considera salir más temprano o acompañado.`);
    }
  });

  if (plan.some((paso) => paso.etapa.dificultad === "alta")) {
    avisos.push("Tu plan incluye la subida al Villonaco: es la parte más exigente, ve con calma.");
  }
  if (ritmoKmH >= 5) {
    avisos.push("Un ritmo rápido cansa más: no olvides hacer los descansos.");
  }
  return avisos;
}

// servicios filtrados por tipo, etapa y texto, ordenados por km
function filtrarServicios(servicios, filtros) {
  const texto = normalizar(filtros.texto.trim());
  return servicios
    .filter((s) => filtros.tipo === "todos" || s.tipo === filtros.tipo)
    .filter((s) => filtros.etapa === "todas" || s.etapa === Number(filtros.etapa))
    .filter((s) =>
      texto === "" ||
      normalizar(s.nombre).includes(texto) ||
      normalizar(s.descripcion).includes(texto)
    )
    .sort((a, b) => a.km - b.km);
}

// minúsculas y sin tildes, así "medico" encuentra "Médico"
const normalizar = (texto) =>
  texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// distancia en km entre dos puntos [lat, lng] (fórmula de haversine)
function distanciaEntre(a, b) {
  const radioTierraKm = 6371;
  const rad = (grados) => (grados * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * radioTierraKm * Math.asin(Math.sqrt(h));
}

// largo de una línea de puntos, en km
const longitudTrazado = (puntos) =>
  puntos.slice(1).reduce((suma, punto, i) => suma + distanciaEntre(puntos[i], punto), 0);

// punto que está a cierta fracción (0 a 1) del recorrido de una línea
function puntoEnTrazado(puntos, fraccion) {
  const f = Math.min(Math.max(fraccion, 0), 1);
  let restante = longitudTrazado(puntos) * f;

  for (let i = 1; i < puntos.length; i++) {
    const tramo = distanciaEntre(puntos[i - 1], puntos[i]);
    if (restante <= tramo && tramo > 0) {
      const t = restante / tramo;
      return [
        puntos[i - 1][0] + (puntos[i][0] - puntos[i - 1][0]) * t,
        puntos[i - 1][1] + (puntos[i][1] - puntos[i - 1][1]) * t
      ];
    }
    restante -= tramo;
  }
  return puntos[puntos.length - 1];
}

// trazado de una etapa; si no hay, una recta entre inicio y fin
const trazadoDeEtapa = (etapa, trazado = {}) => trazado[etapa.id] || [etapa.inicio, etapa.fin];

// posición aproximada de un servicio sobre el trazado de su etapa, según su km
function ubicacionAproximada(servicio, etapas, trazado) {
  const etapa = etapas.find((e) => e.id === servicio.etapa);
  const fraccion = (servicio.km - kmInicioDeEtapa(etapas, etapa.id)) / etapa.distanciaKm;
  return puntoEnTrazado(trazadoDeEtapa(etapa, trazado), fraccion);
}

// días que faltan para la romería (0 si está en curso)
function diasParaLaRomeria(hoy) {
  const { inicioRomeria: inicio, finRomeria: fin } = CONFIG;
  let fecha = new Date(hoy.getFullYear(), inicio.mes, inicio.dia);
  const finRomeria = new Date(hoy.getFullYear(), fin.mes, fin.dia, 23, 59);
  if (hoy > finRomeria) {
    fecha = new Date(hoy.getFullYear() + 1, inicio.mes, inicio.dia);
  }
  if (hoy >= fecha) {
    return 0;
  }
  return Math.ceil((fecha - hoy) / MS_POR_DIA);
}

// porcentaje entero de 0 a 100
const calcularPorcentaje = (parte, total) =>
  total === 0 ? 0 : Math.round((parte / total) * 100);

/*
 * app.js
 * Lógica de la aplicación "Romería del Cisne".
 *
 * El código está organizado en tres partes:
 *   1. Funciones de cálculo: reciben datos y devuelven un resultado, sin tocar
 *      la página (funciones puras, programación funcional).
 *   2. Funciones de la interfaz: dibujan cada sección en la página.
 *   3. Inicio: conecta los botones y formularios cuando la página carga.
 */

/* =====================================================================
   1. FUNCIONES DE CÁLCULO
   ===================================================================== */

// Suma la distancia de una lista de etapas (reduce)
const calcularDistanciaTotal = (etapas) =>
  etapas.reduce((suma, etapa) => suma + etapa.distanciaKm, 0);

// Kilómetro en el que empieza una etapa = suma de las etapas anteriores (filter + reduce)
const kmInicioDeEtapa = (etapas, idEtapa) =>
  calcularDistanciaTotal(etapas.filter((etapa) => etapa.id < idEtapa));

// Convierte un texto "HH:MM" en minutos desde la medianoche
const horaAMinutos = (texto) => {
  const [horas, minutos] = texto.split(":").map(Number);
  return horas * 60 + minutos;
};

// Convierte minutos en un texto "HH:MM". Si pasa de la medianoche, vuelve a empezar.
function minutosAHora(minutos) {
  let total = Math.round(minutos);
  while (total >= 24 * 60) {   // estructura repetitiva: quita días completos
    total -= 24 * 60;
  }
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return `${String(horas).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

// Convierte minutos en un texto como "5 h 20 min"
function formatearDuracion(minutos) {
  const total = Math.round(minutos);
  const horas = Math.floor(total / 60);
  const resto = total % 60;
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`;
}

// Muestra los litros con coma decimal, como se escribe en Ecuador: 2,5 L
const formatearLitros = (litros) => `${String(litros).replace(".", ",")} L`;

// Una subida hace que se camine más lento (estructura condicional switch)
function factorDificultad(dificultad) {
  switch (dificultad) {
    case "alta":  return 1.3;
    case "media": return 1.1;
    default:      return 1.0;
  }
}

// Cuenta cuántos descansos hay en una distancia (estructura repetitiva for)
function contarDescansos(distanciaKm, cadaKm) {
  let descansos = 0;
  for (let km = cadaKm; km < distanciaKm; km += cadaKm) {
    descansos++;
  }
  return descansos;
}

// Calcula tiempo, hora de llegada y agua para UNA etapa
function calcularEtapa(etapa, ritmoKmH, horaSalidaMin) {
  const minutosCaminando = (etapa.distanciaKm / ritmoKmH) * 60 * factorDificultad(etapa.dificultad);
  const descansos = contarDescansos(etapa.distanciaKm, CONFIG.descansoCadaKm);
  const minutosTotales = minutosCaminando + descansos * CONFIG.minutosPorDescanso;
  const horaLlegada = horaSalidaMin + minutosTotales;

  // Agua: medio litro por hora, y medio litro extra si la etapa es difícil
  let litros = (minutosCaminando / 60) * CONFIG.litrosPorHora;
  if (etapa.dificultad === "alta") {
    litros += 0.5;
  }
  litros = Math.ceil(litros * 2) / 2; // redondea hacia arriba a medio litro

  // ¿Se llega de noche?
  const horaDelDia = horaLlegada % (24 * 60);
  const llegaDeNoche = horaLlegada >= 24 * 60 || horaDelDia >= CONFIG.horaNocturna;

  return { etapa, minutosTotales, descansos, horaLlegada, litros, llegaDeNoche };
}

// Calcula el plan completo desde la etapa elegida hasta Loja (filter + map)
const calcularPlan = (etapas, idEtapaInicial, ritmoKmH, horaSalidaMin) =>
  etapas
    .filter((etapa) => etapa.id >= idEtapaInicial)
    .map((etapa) => calcularEtapa(etapa, ritmoKmH, horaSalidaMin));

// Genera avisos según el resultado del plan (estructuras condicionales)
function generarAvisos(plan, ritmoKmH) {
  const avisos = [];

  plan.forEach((paso) => {
    if (paso.llegaDeNoche) {
      avisos.push(`En la etapa ${paso.etapa.id} llegarías de noche: lleva linterna y abrigo, o sal más temprano.`);
    }
    if (paso.minutosTotales > 8 * 60) {
      avisos.push(`La etapa ${paso.etapa.id} te tomaría más de 8 horas: considera salir más temprano o acompañado.`);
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

// Filtra los puntos de servicio según tipo, etapa y texto (filter + sort)
function filtrarServicios(servicios, filtros) {
  const texto = filtros.texto.trim().toLowerCase();
  return servicios
    .filter((s) => filtros.tipo === "todos" || s.tipo === filtros.tipo)
    .filter((s) => filtros.etapa === "todas" || s.etapa === Number(filtros.etapa))
    .filter((s) =>
      texto === "" ||
      s.nombre.toLowerCase().includes(texto) ||
      s.descripcion.toLowerCase().includes(texto)
    )
    .sort((a, b) => a.km - b.km);
}

// Ubica un servicio en el mapa: lo coloca en línea recta entre el inicio y el fin de su etapa
function ubicacionAproximada(servicio) {
  const etapa = ETAPAS.find((e) => e.id === servicio.etapa);
  const fraccion = (servicio.km - kmInicioDeEtapa(ETAPAS, etapa.id)) / etapa.distanciaKm;
  return [
    etapa.inicio[0] + (etapa.fin[0] - etapa.inicio[0]) * fraccion,
    etapa.inicio[1] + (etapa.fin[1] - etapa.inicio[1]) * fraccion
  ];
}

// Días que faltan para la próxima romería (17 de agosto)
function diasParaLaRomeria(hoy) {
  let fecha = new Date(hoy.getFullYear(), 7, 17); // el mes 7 es agosto (enero = 0)
  const finRomeria = new Date(hoy.getFullYear(), 7, 20, 23, 59);
  if (hoy > finRomeria) {
    fecha = new Date(hoy.getFullYear() + 1, 7, 17); // ya pasó: la del próximo año
  }
  if (hoy >= fecha) {
    return 0; // la romería está en curso
  }
  const unDia = 24 * 60 * 60 * 1000;
  return Math.ceil((fecha - hoy) / unDia);
}

/* =====================================================================
   2. FUNCIONES DE LA INTERFAZ
   ===================================================================== */

const $ = (id) => document.getElementById(id);

// Muestra una sección y oculta las demás
function mostrarSeccion(idSeccion) {
  document.querySelectorAll(".seccion").forEach((seccion) => {
    seccion.classList.toggle("activa", seccion.id === idSeccion);
  });
  document.querySelectorAll(".menu button").forEach((boton) => {
    boton.classList.toggle("activo", boton.dataset.seccion === idSeccion);
  });
  // El mapa necesita recalcular su tamaño cuando vuelve a verse
  if (idSeccion === "ruta" && mapa) {
    setTimeout(() => mapa.invalidateSize(), 50);
  }
}

// Cuadros de resumen de la cabecera
function dibujarResumen() {
  const dias = diasParaLaRomeria(new Date());
  const datos = [
    { valor: `${calcularDistanciaTotal(ETAPAS)} km`, texto: "de recorrido" },
    { valor: ETAPAS.length, texto: "etapas" },
    { valor: SERVICIOS.length, texto: "puntos de servicio" },
    { valor: dias === 0 ? "¡Hoy!" : dias, texto: dias === 0 ? "romería en curso" : "días para la romería" }
  ];
  $("resumen").innerHTML = datos
    .map((d) => `<div class="dato"><strong>${d.valor}</strong>${d.texto}</div>`)
    .join("");
}

// Lista de etapas del itinerario
function dibujarEtapas() {
  $("lista-etapas").innerHTML = ETAPAS.map((etapa) => `
    <li class="etapa">
      <div class="etapa-numero">${etapa.id}</div>
      <div>
        <strong>${etapa.desde} → ${etapa.hasta}</strong>
        <p>${etapa.descripcion}</p>
        <div class="detalles">
          <span class="etiqueta">${etapa.fecha}</span>
          <span class="etiqueta">${etapa.distanciaKm} km</span>
          <span class="etiqueta dificultad-${etapa.dificultad}">Dificultad ${etapa.dificultad}</span>
        </div>
      </div>
    </li>
  `).join("");
}

// Mapa con la ruta y los puntos de servicio (usa la librería Leaflet)
let mapa = null;

function dibujarMapa() {
  if (typeof L === "undefined") {
    $("mapa").innerHTML = '<div class="mapa-error">El mapa necesita conexión a internet para cargarse.</div>';
    return;
  }

  mapa = L.map("mapa");
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap"
  }).addTo(mapa);

  // Línea de la ruta: el inicio de la primera etapa y el fin de cada una
  const puntosRuta = [ETAPAS[0].inicio, ...ETAPAS.map((etapa) => etapa.fin)];
  const linea = L.polyline(puntosRuta, { color: "#c99a2e", weight: 5 }).addTo(mapa);
  mapa.fitBounds(linea.getBounds(), { padding: [30, 30] });

  // Marcadores de los lugares donde termina cada etapa
  L.marker(ETAPAS[0].inicio).addTo(mapa).bindPopup(`<b>Inicio:</b> ${ETAPAS[0].desde}`);
  ETAPAS.forEach((etapa) => {
    L.marker(etapa.fin).addTo(mapa)
      .bindPopup(`<b>Fin de la etapa ${etapa.id}:</b> ${etapa.hasta}<br>${etapa.fecha}`);
  });

  // Círculos de colores para los puntos de servicio
  SERVICIOS.forEach((servicio) => {
    const tipo = TIPOS_SERVICIO[servicio.tipo];
    L.circleMarker(ubicacionAproximada(servicio), {
      radius: 7, color: "#fff", weight: 2, fillColor: tipo.color, fillOpacity: 1
    }).addTo(mapa)
      .bindPopup(`<b>${servicio.nombre}</b><br>${tipo.nombre} · km ${servicio.km}<br>${servicio.horario}`);
  });
}

// Llena los filtros de la sección de servicios
function prepararFiltros() {
  const opcionesTipo = Object.entries(TIPOS_SERVICIO)
    .map(([clave, tipo]) => `<option value="${clave}">${tipo.nombre}</option>`);
  $("filtro-tipo").innerHTML = '<option value="todos">Todos</option>' + opcionesTipo.join("");

  const opcionesEtapa = ETAPAS
    .map((etapa) => `<option value="${etapa.id}">${etapa.id}. ${etapa.desde} → ${etapa.hasta}</option>`);
  $("filtro-etapa").innerHTML = '<option value="todas">Todas</option>' + opcionesEtapa.join("");

  ["filtro-tipo", "filtro-etapa"].forEach((id) => $(id).addEventListener("change", dibujarServicios));
  $("filtro-texto").addEventListener("input", dibujarServicios);
}

// Tarjetas de los puntos de servicio, según los filtros elegidos
function dibujarServicios() {
  const resultado = filtrarServicios(SERVICIOS, {
    tipo: $("filtro-tipo").value,
    etapa: $("filtro-etapa").value,
    texto: $("filtro-texto").value
  });

  $("contador-servicios").textContent =
    resultado.length === 1 ? "1 punto encontrado" : `${resultado.length} puntos encontrados`;

  if (resultado.length === 0) {
    $("lista-servicios").innerHTML = '<p class="contador">No hay puntos que coincidan con la búsqueda.</p>';
    return;
  }

  $("lista-servicios").innerHTML = resultado.map((s) => {
    const tipo = TIPOS_SERVICIO[s.tipo];
    return `
      <article class="tarjeta">
        <span class="km">km ${s.km}</span>
        <span class="etiqueta" style="background:${tipo.color};color:#fff">${tipo.nombre}</span>
        <h4 style="margin-top:8px">${s.nombre}</h4>
        <p>${s.descripcion}</p>
        <p><strong>Horario:</strong> ${s.horario} · Etapa ${s.etapa}</p>
      </article>`;
  }).join("");
}

// Prepara el formulario del planificador
function prepararPlanificador() {
  $("plan-etapa").innerHTML = ETAPAS
    .map((etapa) => `<option value="${etapa.id}">${etapa.desde} (${etapa.fecha})</option>`)
    .join("");

  $("form-plan").addEventListener("submit", (evento) => {
    evento.preventDefault(); // evita que la página se recargue
    dibujarPlan();
  });
}

// Tabla con el resultado del planificador
function dibujarPlan() {
  const idEtapa = Number($("plan-etapa").value);
  const ritmo = Number($("plan-ritmo").value);
  const horaSalida = horaAMinutos($("plan-hora").value);

  const plan = calcularPlan(ETAPAS, idEtapa, ritmo, horaSalida);
  const avisos = generarAvisos(plan, ritmo);

  // Totales con reduce
  const totalKm = plan.reduce((suma, paso) => suma + paso.etapa.distanciaKm, 0);
  const totalMinutos = plan.reduce((suma, paso) => suma + paso.minutosTotales, 0);
  const totalLitros = plan.reduce((suma, paso) => suma + paso.litros, 0);

  const filas = plan.map((paso) => `
    <tr>
      <td>${paso.etapa.fecha}</td>
      <td>${paso.etapa.desde} → ${paso.etapa.hasta}</td>
      <td>${paso.etapa.distanciaKm} km</td>
      <td>${formatearDuracion(paso.minutosTotales)} (${paso.descansos} descansos)</td>
      <td class="${paso.llegaDeNoche ? "noche" : ""}">${minutosAHora(paso.horaLlegada)}${paso.llegaDeNoche ? " 🌙" : ""}</td>
      <td>${formatearLitros(paso.litros)}</td>
    </tr>`).join("");

  $("resultado-plan").innerHTML = `
    <div class="tabla-contenedor">
      <table>
        <thead>
          <tr><th>Día</th><th>Tramo</th><th>Distancia</th><th>Tiempo</th><th>Llegada</th><th>Agua</th></tr>
        </thead>
        <tbody>${filas}</tbody>
        <tfoot>
          <tr><td colspan="2">Total</td><td>${totalKm} km</td><td>${formatearDuracion(totalMinutos)}</td><td></td><td>${formatearLitros(totalLitros)}</td></tr>
        </tfoot>
      </table>
    </div>
    ${avisos.length > 0 ? `<ul class="avisos">${avisos.map((a) => `<li>${a}</li>`).join("")}</ul>` : ""}
  `;
}

// ----- Lista de verificación (se guarda en el navegador con localStorage) -----
const CLAVE_CHECKLIST = "romeria-cisne-checklist";

function leerMarcados() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CHECKLIST)) || [];
  } catch (error) {
    return []; // si no se puede leer, se empieza con la lista vacía
  }
}

function guardarMarcados(marcados) {
  try {
    localStorage.setItem(CLAVE_CHECKLIST, JSON.stringify(marcados));
  } catch (error) {
    // si el navegador no permite guardar, la lista funciona igual sin recordar
  }
}

function dibujarChecklist() {
  const marcados = leerMarcados();

  $("lista-checklist").innerHTML = CHECKLIST.map((item) => {
    const listo = marcados.includes(item.id);
    return `
      <label class="${listo ? "listo" : ""}">
        <input type="checkbox" value="${item.id}" ${listo ? "checked" : ""}>
        ${item.texto}
      </label>`;
  }).join("");

  // Barra de progreso
  const porcentaje = Math.round((marcados.length / CHECKLIST.length) * 100);
  $("barra-checklist").style.width = `${porcentaje}%`;
  $("texto-checklist").textContent = `${marcados.length} de ${CHECKLIST.length} listos`;
}

function prepararChecklist() {
  $("lista-checklist").addEventListener("change", (evento) => {
    const id = evento.target.value;
    const marcados = leerMarcados();
    // Si estaba marcado se quita; si no, se agrega
    const nuevos = evento.target.checked
      ? [...marcados, id]
      : marcados.filter((marcado) => marcado !== id);
    guardarMarcados(nuevos);
    dibujarChecklist();
  });
}

function dibujarRecomendaciones() {
  $("lista-recomendaciones").innerHTML = RECOMENDACIONES.map((grupo) => `
    <article class="tarjeta">
      <h4>${grupo.momento}</h4>
      <ul>${grupo.consejos.map((consejo) => `<li>${consejo}</li>`).join("")}</ul>
    </article>
  `).join("");
}

/* =====================================================================
   3. INICIO DE LA APLICACIÓN
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // Menú de navegación
  document.querySelectorAll(".menu button").forEach((boton) => {
    boton.addEventListener("click", () => mostrarSeccion(boton.dataset.seccion));
  });

  dibujarResumen();
  dibujarEtapas();
  dibujarMapa();

  prepararFiltros();
  dibujarServicios();

  prepararPlanificador();
  dibujarPlan(); // muestra un primer cálculo con los valores por defecto

  prepararChecklist();
  dibujarChecklist();
  dibujarRecomendaciones();
});

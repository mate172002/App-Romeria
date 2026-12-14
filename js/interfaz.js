"use strict";

// dibujo de cada sección

const $ = (id) => document.getElementById(id);

const icono = (id, clase = "icono") =>
  `<svg class="${clase}" aria-hidden="true"><use href="#${id}"/></svg>`;

const textoDificultad = (dificultad) => `Dificultad ${dificultad}`;

// resumen de la portada

function dibujarResumen() {
  const dias = diasParaLaRomeria(new Date());
  const indicadores = [
    { valor: calcularDistanciaTotal(ETAPAS), unidad: "km", texto: "de recorrido" },
    { valor: ETAPAS.length, unidad: "", texto: "etapas" },
    { valor: SERVICIOS.length, unidad: "", texto: "puntos de servicio" },
    dias === 0
      ? { valor: "En curso", unidad: "", texto: "romería" }
      : { valor: dias, unidad: dias === 1 ? "día" : "días", texto: "para la romería" }
  ];

  $("resumen").innerHTML = indicadores.map((ind) => `
    <div class="indicador">
      <dt>${ind.texto}</dt>
      <dd>${ind.valor}${ind.unidad ? `<small>${ind.unidad}</small>` : ""}</dd>
    </div>`).join("");
}

// ruta

function dibujarEtapas() {
  $("lista-etapas").innerHTML = ETAPAS.map((etapa) => `
    <li class="etapa">
      <span class="etapa-numero">${etapa.id}</span>
      <article class="etapa-contenido">
        <header>
          <span class="etapa-fecha">${icono("i-calendario")}${etapa.fecha}</span>
          <h3>${etapa.desde} → ${etapa.hasta}</h3>
        </header>
        <p>${etapa.descripcion}</p>
        <footer class="etapa-pie">
          <span class="etiqueta">${etapa.distanciaKm} km</span>
          <span class="etiqueta dificultad-${etapa.dificultad}">${textoDificultad(etapa.dificultad)}</span>
          <button class="enlace" type="button" data-etapa="${etapa.id}">Ver en el mapa</button>
        </footer>
      </article>
    </li>`).join("");

  $("lista-etapas").addEventListener("click", (evento) => {
    const boton = evento.target.closest("[data-etapa]");
    if (boton) enfocarEtapa(Number(boton.dataset.etapa));
  });
}

let mapa = null;
const lineasEtapa = {};

function dibujarMapa() {
  if (typeof L === "undefined") {
    $("mapa").innerHTML = `<div class="mapa-error">${icono("i-info")}El mapa necesita conexión a internet para cargarse.</div>`;
    return;
  }

  mapa = L.map("mapa", { scrollWheelZoom: false });
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 18,
    attribution: "Mapa base &copy; Esri, HERE, Garmin, &copy; colaboradores de OpenStreetMap"
  }).addTo(mapa);
  L.control.scale({ imperial: false }).addTo(mapa);

  const limites = L.latLngBounds([]);
  ETAPAS.forEach((etapa) => {
    const puntos = trazadoDeEtapa(etapa, TRAZADO);
    L.polyline(puntos, { color: "#ffffff", weight: 8, opacity: 0.85 }).addTo(mapa);
    lineasEtapa[etapa.id] = L.polyline(puntos, { color: "#b8862b", weight: 4.5, lineJoin: "round" })
      .addTo(mapa)
      .bindPopup(`<strong>Etapa ${etapa.id}</strong><br>${etapa.desde} → ${etapa.hasta}<br>${etapa.fecha} · ${etapa.distanciaKm} km`);
    limites.extend(lineasEtapa[etapa.id].getBounds());
  });
  mapa.fitBounds(limites, { padding: [30, 30] });

  const marcador = (texto, clase) => L.divIcon({
    className: "",
    html: `<span class="marcador ${clase}">${texto}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });

  L.marker(ETAPAS[0].inicio, { icon: marcador("", "marcador-inicio"), title: ETAPAS[0].desde })
    .addTo(mapa)
    .bindPopup(`<strong>Inicio</strong><br>${ETAPAS[0].desde}`);

  ETAPAS.forEach((etapa) => {
    L.marker(etapa.fin, { icon: marcador(etapa.id, "marcador-etapa"), title: etapa.hasta })
      .addTo(mapa)
      .bindPopup(`<strong>Fin de la etapa ${etapa.id}</strong><br>${etapa.hasta}<br>${etapa.fecha}`);
  });

  SERVICIOS.forEach((servicio) => {
    const tipo = TIPOS_SERVICIO[servicio.tipo];
    L.circleMarker(ubicacionAproximada(servicio, ETAPAS, TRAZADO), {
      radius: 6, color: "#fff", weight: 2, fillColor: tipo.color, fillOpacity: 1
    }).addTo(mapa)
      .bindPopup(`<strong>${servicio.nombre}</strong><br>${tipo.nombre} · km ${servicio.km}<br>${servicio.horario}`);
  });

  const leyenda = L.control({ position: "bottomright" });
  leyenda.onAdd = () => {
    const div = L.DomUtil.create("div", "leyenda");
    div.innerHTML = Object.values(TIPOS_SERVICIO)
      .map((tipo) => `<span><i style="background:${tipo.color}"></i>${tipo.nombre}</span>`)
      .join("");
    return div;
  };
  leyenda.addTo(mapa);
}

// resalta la etapa elegida y acerca el mapa
function enfocarEtapa(idEtapa) {
  if (!mapa) return;
  Object.entries(lineasEtapa).forEach(([id, linea]) => {
    const elegida = Number(id) === idEtapa;
    linea.setStyle({ color: elegida ? "#15284b" : "#b8862b", weight: elegida ? 6 : 4.5 });
    if (elegida) linea.bringToFront();
  });
  mapa.flyToBounds(lineasEtapa[idEtapa].getBounds(), { padding: [40, 40], duration: 0.8 });
  $("mapa").scrollIntoView({ behavior: "smooth", block: "center" });
}

// servicios

function prepararFiltros() {
  const opcionesTipo = Object.entries(TIPOS_SERVICIO)
    .map(([clave, tipo]) => `<option value="${clave}">${tipo.nombre}</option>`);
  $("filtro-tipo").innerHTML = '<option value="todos">Todos los tipos</option>' + opcionesTipo.join("");

  const opcionesEtapa = ETAPAS
    .map((etapa) => `<option value="${etapa.id}">Etapa ${etapa.id} · ${etapa.desde} → ${etapa.hasta}</option>`);
  $("filtro-etapa").innerHTML = '<option value="todas">Todas las etapas</option>' + opcionesEtapa.join("");

  const formulario = $("form-filtros");
  formulario.addEventListener("input", dibujarServicios);
  formulario.addEventListener("submit", (evento) => evento.preventDefault());
  formulario.addEventListener("reset", () => setTimeout(dibujarServicios));
}

function dibujarServicios() {
  const resultado = filtrarServicios(SERVICIOS, {
    tipo: $("filtro-tipo").value,
    etapa: $("filtro-etapa").value,
    texto: $("filtro-texto").value
  });

  $("contador-servicios").textContent = resultado.length === 1
    ? "1 punto encontrado"
    : `${resultado.length} puntos encontrados`;

  if (resultado.length === 0) {
    $("lista-servicios").innerHTML = `
      <div class="vacio">
        ${icono("i-buscar")}
        <p>No hay puntos que coincidan con la búsqueda.</p>
      </div>`;
    return;
  }

  $("lista-servicios").innerHTML = resultado.map((s) => {
    const tipo = TIPOS_SERVICIO[s.tipo];
    return `
      <article class="tarjeta tarjeta-servicio" style="--color-tipo:${tipo.color}">
        <header>
          <span class="tipo-icono">${icono(tipo.icono)}</span>
          <div>
            <span class="tipo-nombre">${tipo.nombre}</span>
            <h3>${s.nombre}</h3>
          </div>
        </header>
        <p>${s.descripcion}</p>
        <dl class="ficha">
          <div><dt>Km</dt><dd>${s.km}</dd></div>
          <div><dt>Etapa</dt><dd>${s.etapa}</dd></div>
          <div><dt>Horario</dt><dd>${s.horario}</dd></div>
        </dl>
      </article>`;
  }).join("");
}

// planificador

function prepararPlanificador() {
  $("plan-etapa").innerHTML = ETAPAS
    .map((etapa) => `<option value="${etapa.id}">${etapa.desde} · ${etapa.fecha}</option>`)
    .join("");

  $("form-plan").addEventListener("submit", (evento) => {
    evento.preventDefault();
    dibujarPlan();
  });

  $("resultado-plan").addEventListener("click", (evento) => {
    if (evento.target.closest("#imprimir-plan")) window.print();
  });
}

function dibujarPlan() {
  const ritmo = Number($("plan-ritmo").value);
  const plan = calcularPlan(ETAPAS, Number($("plan-etapa").value), ritmo, horaAMinutos($("plan-hora").value));
  const totales = resumirPlan(plan);
  const avisos = generarAvisos(plan, ritmo);

  const indicadores = [
    { titulo: "Distancia", valor: `${totales.km} km`, icono: "i-pin" },
    { titulo: "Tiempo en camino", valor: formatearDuracion(totales.minutos), icono: "i-reloj" },
    { titulo: "Agua recomendada", valor: formatearLitros(totales.litros), icono: "i-gota" },
    { titulo: "Llegadas de noche", valor: totales.llegadasNocturnas, icono: "i-luna", alerta: totales.llegadasNocturnas > 0 }
  ];

  const filas = plan.map((paso) => `
    <tr>
      <td><strong>${paso.etapa.fecha}</strong><span class="celda-sub">Etapa ${paso.etapa.id}</span></td>
      <td>${paso.etapa.desde} → ${paso.etapa.hasta}</td>
      <td class="numero">${paso.etapa.distanciaKm} km</td>
      <td><span class="etiqueta dificultad-${paso.etapa.dificultad}">${paso.etapa.dificultad}</span></td>
      <td class="numero">${formatearDuracion(paso.minutosTotales)}<span class="celda-sub">${paso.descansos} descansos</span></td>
      <td class="numero">${minutosAHora(paso.horaLlegada)}${paso.llegaDeNoche ? `<span class="etiqueta etiqueta-noche">${icono("i-luna")}Noche</span>` : ""}</td>
      <td class="numero">${formatearLitros(paso.litros)}</td>
    </tr>`).join("");

  $("resultado-plan").innerHTML = `
    <div class="indicadores-plan">
      ${indicadores.map((ind) => `
        <div class="kpi ${ind.alerta ? "kpi-alerta" : ""}">
          ${icono(ind.icono)}
          <span class="kpi-titulo">${ind.titulo}</span>
          <strong class="kpi-valor">${ind.valor}</strong>
        </div>`).join("")}
    </div>

    <div class="panel panel-tabla">
      <div class="panel-cabecera">
        <h3>Detalle por etapa</h3>
        <button id="imprimir-plan" class="boton boton-secundario" type="button">${icono("i-imprimir")}Imprimir</button>
      </div>
      <div class="tabla-contenedor">
        <table>
          <thead>
            <tr><th>Día</th><th>Tramo</th><th class="numero">Distancia</th><th>Dificultad</th><th class="numero">Tiempo</th><th class="numero">Llegada</th><th class="numero">Agua</th></tr>
          </thead>
          <tbody>${filas}</tbody>
          <tfoot>
            <tr><td colspan="2">Total</td><td class="numero">${totales.km} km</td><td></td><td class="numero">${formatearDuracion(totales.minutos)}</td><td></td><td class="numero">${formatearLitros(totales.litros)}</td></tr>
          </tfoot>
        </table>
      </div>
    </div>

    ${avisos.length > 0 ? `
      <ul class="avisos">
        ${avisos.map((aviso) => `<li>${icono("i-alerta")}<span>${aviso}</span></li>`).join("")}
      </ul>` : ""}
  `;
}

// preparación

function dibujarChecklist() {
  const idsValidos = CHECKLIST.map((item) => item.id);
  const marcados = leerMarcados().filter((id) => idsValidos.includes(id));

  $("lista-checklist").innerHTML = CHECKLIST.map((item) => {
    const listo = marcados.includes(item.id);
    return `
      <label class="check ${listo ? "listo" : ""}">
        <input type="checkbox" value="${item.id}" ${listo ? "checked" : ""}>
        <span class="check-caja">${icono("i-check")}</span>
        <span>${item.texto}</span>
      </label>`;
  }).join("");

  const porcentaje = calcularPorcentaje(marcados.length, CHECKLIST.length);
  $("barra-checklist").style.width = `${porcentaje}%`;
  $("progreso-checklist").setAttribute("aria-valuenow", porcentaje);
  $("texto-checklist").textContent = `${marcados.length} de ${CHECKLIST.length} listos`;
}

function prepararChecklist() {
  $("lista-checklist").addEventListener("change", (evento) => {
    actualizarMarcado(evento.target.value, evento.target.checked);
    dibujarChecklist();
  });
}

function dibujarRecomendaciones() {
  $("lista-recomendaciones").innerHTML = RECOMENDACIONES.map((grupo, indice) => `
    <article class="panel recomendacion">
      <h3><span class="paso">${indice + 1}</span>${grupo.momento}</h3>
      <ul>${grupo.consejos.map((consejo) => `<li>${consejo}</li>`).join("")}</ul>
    </article>`).join("");
}

// emergencias

function dibujarProtocolos() {
  $("lista-protocolos").innerHTML = PROTOCOLOS.map((protocolo) => `
    <article class="tarjeta protocolo">
      <h3>${protocolo.titulo}</h3>
      <ol>${protocolo.pasos.map((paso) => `<li>${paso}</li>`).join("")}</ol>
    </article>`).join("");
}

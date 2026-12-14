"use strict";

// navegación e inicio

const SECCIONES = ["ruta", "servicios", "planificador", "recomendaciones", "emergencias"];

function mostrarSeccion(idSeccion, { enfocar = false, actualizarUrl = true } = {}) {
  const id = SECCIONES.includes(idSeccion) ? idSeccion : SECCIONES[0];

  document.querySelectorAll(".seccion").forEach((seccion) => {
    seccion.hidden = seccion.id !== id;
  });
  document.querySelectorAll("[role=tab]").forEach((pestana) => {
    const activa = pestana.dataset.seccion === id;
    pestana.setAttribute("aria-selected", activa);
    pestana.tabIndex = activa ? 0 : -1;
    if (activa && enfocar) pestana.focus();
  });

  // si se cambia de sección desde abajo, volver al inicio del contenido
  const inicioContenido = document.querySelector(".portada").offsetHeight;
  if (window.scrollY > inicioContenido) {
    window.scrollTo({ top: inicioContenido });
  }

  if (actualizarUrl) history.replaceState(null, "", `#${id}`);

  // si el mapa estaba oculto, Leaflet calcula mal el tamaño
  if (id === "ruta" && mapa) {
    setTimeout(() => mapa.invalidateSize(), 50);
  }
}

function prepararNavegacion() {
  const pestanas = [...document.querySelectorAll("[role=tab]")];

  pestanas.forEach((pestana, indice) => {
    pestana.addEventListener("click", () => mostrarSeccion(pestana.dataset.seccion));

    // flechas izquierda/derecha para moverse entre pestañas
    pestana.addEventListener("keydown", (evento) => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[evento.key];
      if (!paso) return;
      evento.preventDefault();
      const siguiente = pestanas[(indice + paso + pestanas.length) % pestanas.length];
      mostrarSeccion(siguiente.dataset.seccion, { enfocar: true });
    });
  });

  window.addEventListener("hashchange", () => mostrarSeccion(location.hash.slice(1)));
}

document.addEventListener("DOMContentLoaded", () => {
  dibujarResumen();
  dibujarEtapas();
  dibujarMapa();

  prepararFiltros();
  dibujarServicios();

  prepararPlanificador();
  dibujarPlan();

  prepararChecklist();
  dibujarChecklist();
  dibujarRecomendaciones();
  dibujarProtocolos();

  prepararNavegacion();
  mostrarSeccion(location.hash.slice(1), { actualizarUrl: false });
});

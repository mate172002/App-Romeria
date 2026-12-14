"use strict";

// checklist guardada en localStorage

const CLAVE_CHECKLIST = "romeria-cisne-checklist";

// ids marcados que están guardados
function leerMarcados() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CHECKLIST));
    return Array.isArray(guardado) ? guardado : [];
  } catch (error) {
    return [];
  }
}

function guardarMarcados(marcados) {
  try {
    localStorage.setItem(CLAVE_CHECKLIST, JSON.stringify(marcados));
  } catch (error) {
    // sin permiso para guardar: la lista funciona igual, solo no se recuerda
  }
}

// marca o desmarca un elemento y guarda la lista
function actualizarMarcado(id, marcado) {
  const actuales = leerMarcados().filter((item) => item !== id);
  const nuevos = marcado ? [...actuales, id] : actuales;
  guardarMarcados(nuevos);
  return nuevos;
}

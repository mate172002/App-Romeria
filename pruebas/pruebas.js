"use strict";

// pruebas de las funciones de calculos.js

const resultados = [];

function prueba(nombre, funcion) {
  try {
    funcion();
    resultados.push({ nombre, ok: true });
  } catch (error) {
    resultados.push({ nombre, ok: false, detalle: error.message });
  }
}

function igual(obtenido, esperado) {
  const a = JSON.stringify(obtenido);
  const b = JSON.stringify(esperado);
  if (a !== b) throw new Error(`se esperaba ${b} y se obtuvo ${a}`);
}

prueba("calcularDistanciaTotal suma las 4 etapas", () => {
  igual(calcularDistanciaTotal(ETAPAS), 70);
});

prueba("calcularDistanciaTotal con lista vacía da 0", () => {
  igual(calcularDistanciaTotal([]), 0);
});

prueba("kmInicioDeEtapa de la etapa 1 es 0", () => {
  igual(kmInicioDeEtapa(ETAPAS, 1), 0);
});

prueba("kmInicioDeEtapa de la etapa 3 es 37", () => {
  igual(kmInicioDeEtapa(ETAPAS, 3), 37);
});

prueba('horaAMinutos("05:30") = 330', () => {
  igual(horaAMinutos("05:30"), 330);
});

prueba("minutosAHora(330) = 05:30", () => {
  igual(minutosAHora(330), "05:30");
});

prueba("minutosAHora pasa de medianoche", () => {
  igual(minutosAHora(24 * 60 + 75), "01:15");
});

prueba("formatearDuracion con horas y minutos", () => {
  igual(formatearDuracion(320), "5 h 20 min");
});

prueba("formatearDuracion con horas exactas", () => {
  igual(formatearDuracion(120), "2 h");
});

prueba("formatearDuracion con menos de una hora", () => {
  igual(formatearDuracion(45), "45 min");
});

prueba("formatearLitros usa coma decimal", () => {
  igual(formatearLitros(2.5), "2,5 L");
});

prueba("factorDificultad según el terreno", () => {
  igual([factorDificultad("baja"), factorDificultad("media"), factorDificultad("alta")], [1, 1.1, 1.3]);
});

prueba("contarDescansos en 20 km cada 5 km = 3", () => {
  igual(contarDescansos(20, 5), 3);
});

prueba("contarDescansos en 17 km cada 5 km = 3", () => {
  igual(contarDescansos(17, 5), 3);
});

prueba("contarDescansos en 4 km = 0", () => {
  igual(contarDescansos(4, 5), 0);
});

prueba("calcularEtapa: etapa 2 a 4 km/h saliendo a las 05:00", () => {
  const r = calcularEtapa(ETAPAS[1], 4, horaAMinutos("05:00"));
  igual(Math.round(r.minutosTotales), 300); // 255 caminando + 3 descansos de 15
  igual(minutosAHora(r.horaLlegada), "10:00");
  igual(r.litros, 2.5);
  igual(r.llegaDeNoche, false);
});

prueba("calcularEtapa marca llegada de noche", () => {
  const r = calcularEtapa(ETAPAS[2], 3, horaAMinutos("14:00"));
  igual(r.llegaDeNoche, true);
});

prueba("calcularPlan desde la etapa 3 tiene 2 etapas", () => {
  igual(calcularPlan(ETAPAS, 3, 4, 300).map((p) => p.etapa.id), [3, 4]);
});

prueba("resumirPlan suma los km del plan", () => {
  igual(resumirPlan(calcularPlan(ETAPAS, 1, 4, 300)).km, 70);
});

prueba("generarAvisos avisa de la subida al Villonaco", () => {
  const avisos = generarAvisos(calcularPlan(ETAPAS, 1, 4, 300), 4);
  igual(avisos.some((a) => a.includes("Villonaco")), true);
});

prueba("generarAvisos sin la etapa 3 no menciona la subida", () => {
  const avisos = generarAvisos(calcularPlan(ETAPAS, 4, 4, 300), 4);
  igual(avisos.some((a) => a.includes("Villonaco")), false);
});

prueba("filtrarServicios por tipo médico", () => {
  const r = filtrarServicios(SERVICIOS, { tipo: "medico", etapa: "todas", texto: "" });
  igual(r.every((s) => s.tipo === "medico"), true);
  igual(r.length, 5);
});

prueba("filtrarServicios busca sin importar tildes", () => {
  const r = filtrarServicios(SERVICIOS, { tipo: "todos", etapa: "todas", texto: "medica" });
  igual(r.length > 0, true);
});

prueba("filtrarServicios ordena por km", () => {
  const km = filtrarServicios(SERVICIOS, { tipo: "todos", etapa: "todas", texto: "" }).map((s) => s.km);
  igual(km, [...km].sort((a, b) => a - b));
});

prueba("distanciaEntre: un grado de latitud mide unos 111 km", () => {
  igual(Math.round(distanciaEntre([0, 0], [1, 0])), 111);
});

prueba("longitudTrazado de una línea en L suma sus tramos", () => {
  const linea = [[0, 0], [1, 0], [1, 1]];
  igual(longitudTrazado(linea).toFixed(3), (distanciaEntre([0, 0], [1, 0]) + distanciaEntre([1, 0], [1, 1])).toFixed(3));
});

prueba("puntoEnTrazado en 0 y en 1 da los extremos", () => {
  const linea = [[0, 0], [0, 1], [0, 2]];
  igual(puntoEnTrazado(linea, 0), [0, 0]);
  igual(puntoEnTrazado(linea, 1), [0, 2]);
});

prueba("puntoEnTrazado en 0,5 da la mitad del recorrido", () => {
  igual(puntoEnTrazado([[0, 0], [0, 1], [0, 2]], 0.5), [0, 1]);
});

prueba("los trazados de etapas seguidas empalman", () => {
  igual([1, 2, 3].every((id) => distanciaEntre(TRAZADO[id].at(-1), TRAZADO[id + 1][0]) < 0.05), true);
});

prueba("cada trazado empieza y termina en los lugares de su etapa", () => {
  igual(ETAPAS.every((e) => distanciaEntre(TRAZADO[e.id][0], e.inicio) < 0.05 && distanciaEntre(TRAZADO[e.id].at(-1), e.fin) < 0.05), true);
});

prueba("ubicacionAproximada al km 0 coincide con el inicio de la ruta", () => {
  igual(ubicacionAproximada({ etapa: 1, km: 0 }, ETAPAS, TRAZADO), ETAPAS[0].inicio);
});

prueba("ubicacionAproximada sin trazado usa la recta", () => {
  const [lat] = ubicacionAproximada({ etapa: 1, km: 10 }, ETAPAS, {});
  igual(lat.toFixed(4), ((ETAPAS[0].inicio[0] + ETAPAS[0].fin[0]) / 2).toFixed(4));
});

prueba("diasParaLaRomeria un día antes = 1", () => {
  igual(diasParaLaRomeria(new Date(2026, 7, 16)), 1);
});

prueba("diasParaLaRomeria durante la romería = 0", () => {
  igual(diasParaLaRomeria(new Date(2026, 7, 18, 10)), 0);
});

prueba("diasParaLaRomeria después cuenta hasta el año siguiente", () => {
  igual(diasParaLaRomeria(new Date(2026, 7, 21)) > 300, true);
});

prueba("calcularPorcentaje con total 0 da 0", () => {
  igual(calcularPorcentaje(0, 0), 0);
});

prueba("calcularPorcentaje redondea", () => {
  igual(calcularPorcentaje(1, 3), 33);
});

// mostrar resultados

const aprobadas = resultados.filter((r) => r.ok).length;
const enNavegador = typeof document !== "undefined";

if (enNavegador) {
  document.getElementById("resumen-pruebas").textContent =
    `${aprobadas} de ${resultados.length} pruebas aprobadas`;
  document.getElementById("resumen-pruebas").className =
    aprobadas === resultados.length ? "ok" : "error";
  document.getElementById("lista-pruebas").innerHTML = resultados.map((r) => `
    <tr class="${r.ok ? "ok" : "error"}">
      <td>${r.ok ? "✔" : "✘"}</td>
      <td>${r.nombre}${r.detalle ? `<br><small>${r.detalle}</small>` : ""}</td>
    </tr>`).join("");
} else {
  resultados.forEach((r) => console.log(`${r.ok ? "OK " : "ERR"} ${r.nombre}${r.detalle ? " -> " + r.detalle : ""}`));
  console.log(`\n${aprobadas}/${resultados.length} aprobadas`);
  if (aprobadas !== resultados.length) process.exitCode = 1;
}

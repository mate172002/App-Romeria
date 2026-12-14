# Planificación del proyecto

## Problema

Cada año, en agosto, miles de personas caminan unos 70 km desde el santuario de El Cisne hasta la ciudad de Loja acompañando la imagen de la Virgen. La información que necesitan (itinerario, puntos de agua, puestos médicos, recomendaciones) está dispersa en redes sociales, noticias y avisos de radio, y muchas veces llega tarde o incompleta.

Esto provoca problemas que se repiten cada año: deshidratación, agotamiento, ampollas, personas que caminan de noche sin preparación y peregrinos que no saben dónde pedir ayuda.

## Objetivo

Desarrollar una aplicación web que reúna en un solo lugar la información de la romería y ayude a cada peregrino a planificar su caminata según su ritmo.

## Alcance

**Incluye:**
- Mapa e itinerario de las 4 etapas de la ruta.
- Listado de puntos de servicio con filtros y buscador.
- Planificador de tiempos, descansos y agua.
- Lista de verificación que se guarda en el navegador.
- Recomendaciones y guía de emergencias.

**No incluye:**
- Registro de usuarios ni inicio de sesión.
- Base de datos en un servidor (los datos están en un archivo JavaScript).
- Ubicación en tiempo real del peregrino ni de la procesión.
- Datos oficiales: se usan datos referenciales con fines académicos.

## Cronograma

| Semana | Unidad / temas | Actividades |
|---|---|---|
| S1 | Unidad 1 · Tema 1 | Investigar tipos de diagramas. Elegir el problema (romería) y definir el alcance. |
| S2 | Unidad 1 · Tema 2 | Diagrama de casos de uso y diagrama de arquitectura. |
| S3 | Unidad 2 · Tema 3 | Crear el repositorio en GitHub. Preparar el entorno (VS Code, navegador). Diagrama de flujo del planificador. |
| S4 | Unidad 2 · Tema 4 | Primer avance: estructura HTML, estilos y archivo de datos. |
| S5 | Unidad 3 · Tema 5 | Secciones de ruta y puntos de servicio con estructuras condicionales y filtros. |
| S6 | Unidad 3 · Tema 6 | Planificador con estructuras repetitivas. Comentarios en el código. |
| S7 | Unidad 4 · Tema 7 | Refactorizar con programación funcional (`map`, `filter`, `reduce`). Lista de verificación con `localStorage`. Revisión de código en el foro. |
| S8 | Unidad 4 · Tema 8 | Pruebas finales, README, documento, presentación y video demostrativo. |

## Relación con los contenidos de la asignatura

| Contenido | Dónde se aplica |
|---|---|
| Diagramas de funcionalidad | Casos de uso y diagrama de flujo en `docs/diagramas.md`. |
| Arquitectura de software | Separación en presentación (`index.html`, `estilos.css`, `interfaz.js`), lógica (`calculos.js`, `app.js`) y datos (`datos.js`, `almacenamiento.js`). |
| Herramientas de desarrollo | Git y GitHub para el control de versiones. |
| Estructuras condicionales | `if`, `switch` y operador ternario en `factorDificultad`, `calcularEtapa`, `generarAvisos` y `diasParaLaRomeria`. |
| Estructuras repetitivas | `for` en `contarDescansos`, `while` en `minutosAHora`, `forEach` al recorrer etapas y servicios. |
| Programación funcional | Funciones puras y `map`, `filter`, `reduce`, `some`, `find` en `calcularPlan`, `filtrarServicios` y `resumirPlan`. |
| Pruebas | Pruebas unitarias de las funciones de `calculos.js` en `pruebas/`. |

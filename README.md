# Romería del Cisne · Guía del peregrino

Aplicación web que ayuda a los peregrinos de la Romería de la Virgen del Cisne (de El Cisne a Loja, Ecuador) a planificar y recorrer la caminata de forma más segura.

## Objetivo del sistema

Reunir en un solo lugar la información que necesita un peregrino: la ruta y sus etapas, dónde encontrar agua, atención médica, baños y zonas de descanso, cuánto tiempo le tomará cada tramo y qué debe llevar. Así se reducen los riesgos de deshidratación, agotamiento y desorientación durante los aproximadamente 70 km del recorrido.

## Funcionalidades

| Sección | Qué hace |
|---|---|
| **Ruta** | Muestra el mapa del recorrido y el itinerario por etapas (fecha, distancia y dificultad). |
| **Puntos de servicio** | Lista los puntos de hidratación, atención médica, descanso y baños, con filtros por tipo y etapa y un buscador. |
| **Planificador** | Según la etapa de inicio, el ritmo y la hora de salida, calcula el tiempo de cada etapa, la hora de llegada, el número de descansos y el agua recomendada. Avisa si se llegaría de noche. |
| **Recomendaciones** | Lista de verificación de lo que hay que llevar (se guarda en el navegador) y consejos para antes, durante y después de la caminata. |
| **Emergencias** | Acceso directo al ECU 911 y guía rápida de qué hacer en situaciones comunes. |

La cabecera muestra además un resumen con la distancia total, el número de etapas y servicios, y los días que faltan para la próxima romería.

## Tecnologías

- HTML5 y CSS3
- JavaScript (sin frameworks)
- [Leaflet](https://leafletjs.com/) con el mapa topográfico de Esri (datos de OpenStreetMap)
- Trazado de la ruta calculado con [OSRM](https://project-osrm.org/) sobre OpenStreetMap y guardado en `js/trazado.js`, para que el mapa siga los caminos sin depender de un servicio externo
- `localStorage` del navegador para guardar la lista de verificación
- Git y GitHub para el control de versiones

## Cómo ejecutarla

1. Descarga o clona el repositorio.
2. Abre el archivo `index.html` con cualquier navegador.

No necesita instalación. El mapa requiere conexión a internet; el resto funciona sin conexión.

Cada sección tiene su propia dirección (`index.html#planificador`, `index.html#servicios`, etc.), así que se puede compartir un enlace directo. El resultado del planificador se puede imprimir o guardar como PDF con el botón **Imprimir**.

## Pruebas

Las funciones de cálculo tienen pruebas unitarias. Para correrlas, abre `pruebas/index.html` en el navegador: muestra cuántas pruebas pasan y el detalle de cada una.

## Estructura del proyecto

```
romeria-cisne/
├── index.html          Página principal
├── css/
│   └── estilos.css     Apariencia
├── js/
│   ├── datos.js           Datos: etapas, servicios, recomendaciones, configuración
│   ├── trazado.js         Coordenadas del recorrido de cada etapa por los caminos
│   ├── calculos.js        Lógica: funciones puras de cálculo
│   ├── almacenamiento.js  Lista de verificación en localStorage
│   ├── interfaz.js        Dibujo de cada sección
│   └── app.js             Navegación e inicio
├── pruebas/
│   ├── index.html         Página que ejecuta las pruebas
│   └── pruebas.js         Pruebas unitarias de calculos.js
└── docs/
    ├── planificacion.md   Problema, alcance y cronograma
    └── diagramas.md       Casos de uso, flujo y arquitectura
```

## Nota sobre los datos

Las fechas, distancias, horarios y ubicaciones son **referenciales** y se prepararon con fines académicos. Antes de usar la aplicación en una romería real, deben verificarse con la información oficial que se publica cada año.

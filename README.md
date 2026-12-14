# Romería del Cisne · Guía del peregrino

Aplicación web que ayuda a los peregrinos de la Romería de la Virgen del Cisne (de El Cisne a Loja, Ecuador) a planificar y recorrer la caminata de forma más segura.

## Integrantes

- [Tu nombre completo]

## Fecha

[Fecha de entrega]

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
- [Leaflet](https://leafletjs.com/) con mapas de OpenStreetMap
- `localStorage` del navegador para guardar la lista de verificación
- Git y GitHub para el control de versiones

## Cómo ejecutarla

1. Descarga o clona el repositorio.
2. Abre el archivo `index.html` con cualquier navegador.

No necesita instalación. El mapa requiere conexión a internet; el resto funciona sin conexión.

## Estructura del proyecto

```
romeria-cisne/
├── index.html          Página principal
├── css/
│   └── estilos.css     Apariencia
├── js/
│   ├── datos.js        Datos: etapas, servicios, recomendaciones
│   └── app.js          Lógica: cálculos e interfaz
└── docs/
    ├── planificacion.md   Problema, alcance y cronograma
    └── diagramas.md       Casos de uso, flujo y arquitectura
```

## Nota sobre los datos

Las fechas, distancias, horarios y ubicaciones son **referenciales** y se prepararon con fines académicos. Antes de usar la aplicación en una romería real, deben verificarse con la información oficial que se publica cada año.

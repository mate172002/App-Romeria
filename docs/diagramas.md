# Diagramas del sistema

GitHub dibuja automáticamente estos diagramas (están escritos en Mermaid). También se pueden abrir en https://mermaid.live para exportarlos como imagen.

## 1. Diagrama de casos de uso

```mermaid
flowchart LR
    P["Peregrino"]

    subgraph Sistema["Aplicación Romería del Cisne"]
        UC1(["Ver ruta e itinerario"])
        UC2(["Consultar puntos de servicio"])
        UC3(["Filtrar y buscar servicios"])
        UC4(["Planificar la caminata"])
        UC5(["Marcar lista de verificación"])
        UC6(["Leer recomendaciones"])
        UC7(["Llamar a emergencias"])
    end

    P --- UC1
    P --- UC2
    P --- UC4
    P --- UC5
    P --- UC6
    P --- UC7
    UC3 -. "extiende" .-> UC2
```

| Caso de uso | Descripción |
|---|---|
| Ver ruta e itinerario | El peregrino ve el mapa y las 4 etapas con fecha, distancia y dificultad. |
| Consultar puntos de servicio | Ve los puntos de agua, atención médica, descanso y baños. |
| Filtrar y buscar servicios | Filtra por tipo o etapa, o escribe un texto para buscar. |
| Planificar la caminata | Elige etapa de inicio, ritmo y hora; el sistema calcula tiempos, llegada y agua. |
| Marcar lista de verificación | Marca lo que ya preparó; el avance se guarda en el navegador. |
| Leer recomendaciones | Consulta consejos para antes, durante y después de la caminata. |
| Llamar a emergencias | Llama al ECU 911 con un botón y lee qué hacer en casos comunes. |

## 2. Diagrama de flujo del planificador

```mermaid
flowchart TD
    A([Inicio]) --> B[/"Usuario elige etapa inicial, ritmo y hora de salida"/]
    B --> C["Tomar las etapas desde la elegida hasta Loja"]
    C --> D{"¿Quedan etapas por calcular?"}
    D -- Sí --> E["Tiempo = distancia ÷ ritmo × factor de dificultad"]
    E --> F["Contar un descanso cada 5 km"]
    F --> G["Calcular hora de llegada y litros de agua"]
    G --> H{"¿Llega después de las 18:30?"}
    H -- Sí --> I["Marcar la etapa como nocturna y agregar aviso"]
    H -- No --> D
    I --> D
    D -- No --> J["Sumar totales de distancia, tiempo y agua"]
    J --> K[/"Mostrar tabla y avisos"/]
    K --> L([Fin])
```

## 3. Diagrama de flujo de los filtros de servicios

```mermaid
flowchart TD
    A([Usuario cambia un filtro]) --> B["Leer tipo, etapa y texto"]
    B --> C["Filtrar por tipo"]
    C --> D["Filtrar por etapa"]
    D --> E["Filtrar por texto en nombre o descripción"]
    E --> F["Ordenar por kilómetro"]
    F --> G{"¿Hay resultados?"}
    G -- Sí --> H[/"Mostrar tarjetas y contador"/]
    G -- No --> I[/"Mostrar mensaje: no hay coincidencias"/]
    H --> J([Fin])
    I --> J
```

## 4. Diagrama de arquitectura

La aplicación sigue una arquitectura por capas que se ejecuta completa en el navegador del usuario (cliente), sin servidor propio.

```mermaid
flowchart TB
    U["Usuario<br/>navegador web o celular"]

    subgraph Presentacion["Capa de presentación"]
        HTML["index.html<br/>estructura de la página"]
        CSS["css/estilos.css<br/>apariencia"]
        UI["js/interfaz.js<br/>dibujo de las secciones"]
    end

    subgraph Logica["Capa de lógica"]
        APP["js/app.js<br/>navegación e inicio"]
        CALC["js/calculos.js<br/>funciones puras"]
    end

    subgraph Datos["Capa de datos"]
        DATOS["js/datos.js<br/>etapas, servicios, recomendaciones"]
        TRAZ["js/trazado.js<br/>recorrido por los caminos"]
        ALM["js/almacenamiento.js"]
        LS[("localStorage<br/>lista de verificación")]
    end

    subgraph Externos["Servicios externos"]
        MAP["Leaflet + Esri World Topo<br/>mapa"]
    end

    PR["pruebas/<br/>pruebas unitarias"]

    U --> HTML
    HTML --> CSS
    HTML --> APP
    APP --> UI
    UI --> CALC
    UI --> ALM
    ALM <--> LS
    CALC --> DATOS
    UI --> DATOS
    UI --> TRAZ
    UI --> MAP
    PR --> CALC
```

| Archivo | Responsabilidad |
|---|---|
| `datos.js` | Datos fijos de la romería y valores de configuración. |
| `trazado.js` | Coordenadas del recorrido real de cada etapa, para dibujar la ruta sobre los caminos. |
| `calculos.js` | Cálculos sin acceso a la página; por eso se pueden probar por separado. |
| `almacenamiento.js` | Leer y guardar la lista de verificación. |
| `interfaz.js` | Generar el HTML de cada sección y responder a los formularios. |
| `app.js` | Cambiar de sección y arrancar la aplicación. |

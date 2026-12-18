# Documentación técnica

Información detallada sobre la estructura, desarrollo y extensión del proyecto.

---

## Estructura del proyecto

```
bpmn-dmn-mcp/
├── src/
│   ├── index.js       Punto de entrada: lee y escribe JSON-RPC por stdio
│   ├── mcp.js         Protocolo MCP: initialize, tools/list, tools/call
│   ├── tools.js       Definición de las cinco herramientas y sus argumentos
│   ├── xml.js         Parser XML mínimo, sin dependencias
│   ├── bpmn.js        Índice de modelos BPMN y validación estructural
│   ├── lint.js        Reglas de buenas prácticas para BPMN (BPM-Lxxx)
│   ├── summarize.js   Resumen de procesos y enumeración de caminos
│   ├── dmn.js         Tablas de decisión: carga, validación y evaluación
│   └── feel.js        Subconjunto de FEEL para las celdas de entrada
├── test/              Pruebas unitarias e integración (node:test)
├── examples/          Ficheros de ejemplo, correctos y con errores
├── setup-claude.js    Script de setup (Node.js puro, multiplataforma)
├── remove-claude.js   Script de desinstalación
├── setup.bat          Wrapper para Windows
├── setup.sh           Wrapper para macOS/Linux
├── README.md          Documentación para usuarios
├── SETUP.md           Guía de instalación paso a paso
├── TECHNICAL.md       Este archivo
├── package.json
├── LICENSE
└── .gitignore
```

---

## Desarrollo: Comenzar

1. **Instala las dependencias de desarrollo (opcionales):**

   ```bash
   npm install  # No hay dependencias de runtime, pero las de dev pueden ayudar
   ```

2. **Ejecuta las pruebas:**

   ```bash
   npm test
   ```

   Resultado esperado: `# fail 0`

3. **Arranca el servidor manualmente:**

   ```bash
   npm start
   ```

   Verás: `bpmn-dmn-mcp 0.4.0 listo (stdio)`

---

## Referencia de herramientas

### `score_bpmn` ⭐ NUEVO

Calcula un score 0-100 para un modelo BPMN basado en buenas prácticas.

**Argumentos:**
- `xml` (texto, obligatorio): contenido completo del `.bpmn`

**Resultado:**
- `score` (0-100): puntuación general
- `categories` (objeto): desglose por categoría (estructura, nombres, lógica, mejoras)
  - Cada categoría tiene `score` e `items` (lista de hallazgos)
  - Cada item tiene `issue`, `points`, `fix` (si aplica) y `severity`
- `summary` (objeto): recomendación y top 5 mejoras

**Categorías de puntuación:**
1. **Estructura (40%)**: validez, eventos inicio/fin, alcanzabilidad, conexiones correctas
2. **Nombres y documentación (30%)**: nombres en tareas, eventos, pasarelas, condiciones
3. **Lógica (20%)**: sin duplicaciones, todos los nodos con salida
4. **Mejoras (10%)**: bonificaciones y pequeños ajustes

**Ejemplo de respuesta:**
```json
{
  "score": 85,
  "maxScore": 100,
  "categories": {
    "structure": {
      "score": 35,
      "max": 40,
      "items": [
        { "issue": "✅ Modelo estructuralmente válido", "points": 15, "severity": "ok" },
        { "issue": "✅ Proceso tiene evento de inicio", "points": 5, "severity": "ok" }
      ]
    }
  },
  "summary": {
    "level": "Bueno",
    "emoji": "✅",
    "recommendation": "✅ Bueno: Tu modelo está bueno. Implementa 2 de estas mejoras para subirlo a 100.",
    "topImprovements": ["Añade nombres a 2 tareas sin nombre", "Corrige 1 evento de fin con salidas"]
  }
}
```

---

### `score_dmn` ⭐ NUEVO

Calcula un score 0-100 para una tabla DMN basado en estructura, calidad y completitud.

**Argumentos:**
- `xml` (obligatorio): contenido completo del `.dmn`
- `domains` (opcional): valores posibles de cada entrada para verificar huecos

**Resultado:**
- `score` (0-100): puntuación general
- `categories` (objeto): desglose por categoría (estructura, calidad, completitud)
- `summary` (objeto): recomendación y mejoras principales

**Categorías de puntuación:**
1. **Estructura (40%)**: validez, presencia de reglas, política de decisión
2. **Calidad (35%)**: sin solapamientos, resultados consistentes, política apropiada
3. **Completitud (25%)**: sin huecos (si se pasan dominios), documentación

**Ejemplo:**
```json
{
  "score": 92,
  "maxScore": 100,
  "categories": {
    "structure": { "score": 40, "max": 40 },
    "quality": { "score": 32, "max": 35 },
    "completeness": { "score": 20, "max": 25 }
  },
  "summary": {
    "level": "Excelente",
    "emoji": "🌟",
    "recommendation": "🌟 Excelente: Tu tabla está excelente. Excelente trabajo.",
    "topImprovements": []
  }
}
```

---

### `validate_bpmn`

Comprueba la integridad estructural de un modelo BPMN.

**Argumentos:**
- `xml` (texto, obligatorio): contenido completo del `.bpmn`

**Resultado:**
- `valid` (booleano)
- `errors` (lista de errores con código, severidad, elementId, mensaje)
- `warnings` (lista de avisos)
- `stats` (números: procesos, nodos, flujos)

**Códigos de error:**
| Código | Significado |
|--------|-------------|
| BPM-V001 | XML mal formado |
| BPM-V002 | La raíz no es `definitions` |
| BPM-V003 | No hay ningún `process` |
| BPM-V004 | Identificador repetido |
| BPM-V005 | Un flujo no tiene `sourceRef` o `targetRef` |
| BPM-V006 | Un flujo apunta a elemento que no existe |
| BPM-V007 | `incoming`/`outgoing` citan un id que no es flujo |
| BPM-V008 | Una forma referencia elemento que no existe |
| BPM-V009 | El proceso no tiene evento de inicio |
| BPM-V010 | `incoming`/`outgoing` no coinciden con flujo real |

---

### `lint_bpmn`

Revisa buenas prácticas y patrones recomendados.

**Argumentos:**
- `xml` (obligatorio)
- `disable` (opcional): lista de códigos a ignorar, ej: `["BPM-L001", "BPM-L002"]`

**Resultado:**
- `valid` (false solo si hay errores graves)
- `findings` (hallazgos con regla, severidad, elementId, mensaje)
- `summary` (números: errores, avisos, reglas ejecutadas)

**Reglas disponibles:**
| Código | Severidad | Regla |
|--------|-----------|-------|
| BPM-L001 | warning | Tarea sin nombre |
| BPM-L002 | warning | Evento sin nombre |
| BPM-L003 | warning | Pasarela con varias salidas sin nombre |
| BPM-L004 | warning | Salida de pasarela sin condición |
| BPM-L005 | warning | Nodo no alcanzable desde inicio |
| BPM-L006 | warning | Nodo sin salidas que no es de fin |
| BPM-L007 | error | Evento de fin con flujos de salida |
| BPM-L008 | error | Evento de inicio con flujos de entrada |
| BPM-L009 | warning | Proceso sin evento de fin |
| BPM-L010 | warning | Dos flujos conectan los mismos nodos |
| BPM-L011 | warning | Proceso sin evento de inicio |

---

### `summarize_process`

Describe el proceso sin necesidad de leer el XML.

**Argumentos:**
- `xml` (obligatorio)

**Resultado:**
- `processes` (lista de procesos con sus estadísticas)
- `participants` (lista de participantes/carriles)
- `markdown` (descripción en Markdown)

---

### `validate_dmn`

Valida una tabla de decisión: detecta solapamientos y huecos.

**Argumentos:**
- `xml` (obligatorio)
- `domains` (opcional): valores posibles por columna
  
  Ejemplo: `{"Tipo cliente": ["VIP", "Estándar", "Empresa"], "Importe": [500, 1500]}`

**Resultado:**
- `valid` (booleano)
- `errors` / `warnings` (con código y mensaje)
- `stats` (números de decisiones, reglas, etc.)
- `decisions` (análisis por cada decisión: `hitPolicy`, `overlaps`, `gaps`)

**Políticas de acierto (hitPolicy):**
| Política | ¿Reglas solapadas? | Validación |
|----------|-------------------|-----------|
| UNIQUE | No | Error si hay solapamiento |
| ANY | Sí, si resultan igual | Error si resultados distintos |
| FIRST / PRIORITY / COLLECT / RULE ORDER / OUTPUT ORDER | Sí | Avisos, no error |

**Códigos de error:**
| Código | Significado |
|--------|-------------|
| DMN-V001 | XML mal formado o raíz incorrecta |
| DMN-V002 | No hay ninguna decisión |
| DMN-V003 | Decisión sin `decisionTable` |
| DMN-V004 | Política de acierto desconocida |
| DMN-V005 | Regla con distinto número de entradas/salidas |
| DMN-V006 | Identificador repetido |
| DMN-V007 | Solapamiento incompatible con política |
| DMN-V008 | Entrada no soportada (se ignora) |
| DMN-V009 | Posible solapamiento (no confirmado) |
| DMN-V010 | Combinación sin regla (hueco) |
| DMN-V011 | No se comprueban huecos (falta dominio) |
| DMN-V012 | Tabla sin reglas |

---

### `evaluate_dmn`

Aplica una decisión a valores concretos.

**Argumentos:**
- `xml` (obligatorio)
- `inputs` (obligatorio): objeto con valores por columna
  
  Ejemplo: `{"Tipo cliente": "VIP", "Importe": 1200}`

- `decisionId` (opcional): si el documento tiene varias decisiones

**Resultado:**
- `decisionId` / `decisionName`
- `hitPolicy`
- `matchedRules` (reglas que coinciden)
- `result` (valores de salida)
- `warnings` (si hay)

**Tipos de valores:**
- Números: `1200`
- Texto: `"VIP"`
- Booleanos: `true` / `false`

**Expresiones en celdas de entrada:**
| Expresión | Significado |
|-----------|-------------|
| `-` o vacía | Cualquier valor |
| `"VIP"` | Igual a VIP |
| `< 1000`, `<= 1000`, `> 1000`, `>= 1000` | Comparación |
| `= 5` | Igual a 5 |
| `[1..10]` | Entre 1 y 10 (inclusive) |
| `(1..10)` | Entre 1 y 10 (exclusivo) |
| `[1..10)` | Mixto |
| `"A", "B", [10..20]` | Cualquiera de la lista |
| `not("A", "B")` | Cualquier valor salvo los indicados |

---

## Desarrollo: Añadir una regla

1. Abre `src/lint.js`
2. En `LINT_RULES`, añade una entrada con id nuevo (ej: `BPM-L012`):
   ```javascript
   BPM-L012: { severity: 'warning', title: 'Mi regla', description: '...' }
   ```
3. En `checks`, implementa la comprobación
4. Añade una prueba en `test/lint.test.js`
5. Documenta el código en esta sección

---

## Desarrollo: Añadir una herramienta

1. Escribe la lógica en un módulo de `src/` (sin dependencias de MCP)
2. Regístrala en `TOOLS` dentro de `src/tools.js`:
   - Nombre
   - Descripción (lo que el asistente lee)
   - JSON Schema
   - Manejador
3. Añade pruebas en `test/`
4. Documenta aquí

---

## Convenciones del proyecto

- **Código y comentarios:** español
- **Identificadores técnicos:** inglés
- **Sin dependencias de runtime** (si alguna vez se necesita una, justifícalo en el PR)
- **Cada error/aviso:** código estable para poder identificarlo y desactivarlo

---

## Limitaciones

- Solo BPMN 2.0 (XML) y DMN 1.3+ (tablas de decisión)
- Validación estructural y de buenas prácticas (no simula ejecución)
- FEEL: solo subconjunto descrito (sin fechas, funciones, cálculos)
- `validate_dmn`: huecos solo con dominios indicados
- Probado en Node 22; debería funcionar en Node 20+

---

## Roadmap

- [x] v0.1: `validate_bpmn` y pruebas
- [x] v0.2: `lint_bpmn` con reglas configurables
- [x] v0.3: `validate_dmn` con solapamientos y huecos
- [x] v0.4: `evaluate_dmn`, `summarize_process` y documentación
- [ ] v1.0: Publicación en registro de MCP, verificación en equipos

---

## Contribuir

Las ideas, issues y PRs son bienvenidas. Para cambios grandes, abre un issue primero.

Flujo:
1. Ramas `feature/*` → integración en `develop` por PR
2. `develop` → `main` cuando está estable
3. Cada PR debe pasar `npm test`

---

## Testing

```bash
npm test                       # Todas las pruebas
node --test test/lint.test.js  # Solo un fichero
```

Cobertura:
- `xml.test.js`: Parser y entidades
- `feel.test.js`: Expresiones de celdas DMN
- `bpmn.test.js`: Validación BPMN
- `lint.test.js`: Cada regla del linter
- `summarize.test.js`: Resumen de procesos
- `dmn.test.js`: Validación de tablas DMN
- `evaluate.test.js`: Evaluación de decisiones
- `mcp.test.js`: Protocolo MCP

---

## Licencia

MIT

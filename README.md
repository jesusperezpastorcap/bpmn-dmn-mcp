# bpmn-dmn-mcp

Servidor [Model Context Protocol (MCP)](https://modelcontextprotocol.io) que permite a asistentes de IA (Claude Desktop, Claude Code, etc.) **leer, validar y verificar modelos BPMN 2.0 y DMN**.

> Estado: **v0.1.0 en desarrollo**. Incluye `validate_bpmn`, todavía sin probar en un equipo real. La API de herramientas puede cambiar antes de la v1.0.

## Qué problema resuelve

Los modelos de procesos (BPMN) y de decisiones (DMN) contienen lógica de negocio: qué pasos siguen un trámite y qué reglas deciden un resultado. Las herramientas habituales solo comprueban que el XML sea sintácticamente correcto. No detectan, por ejemplo, un flujo que apunta a una tarea borrada, una tabla de decisión con reglas que se solapan o un camino del proceso que nunca se alcanza.

Este proyecto quiere llenar ese hueco y exponerlo a un asistente de IA. Así, en lugar de revisar un diagrama a ojo, puedes pedirle a Claude que valide el modelo y te explique los errores.

## Qué hace hoy (v0.1)

Una sola herramienta, **`validate_bpmn`**, que recibe el contenido de un fichero `.bpmn` y devuelve:

- **Errores** (`valid: false`): XML mal formado, identificadores duplicados, flujos que apuntan a elementos inexistentes, `incoming`/`outgoing` que citan flujos que no existen, formas del diagrama que referencian elementos borrados y ausencia de `process`.
- **Avisos** (no invalidan el modelo): falta de evento de inicio, o `incoming`/`outgoing` que no coinciden con el flujo real.
- **Estadísticas**: número de procesos, nodos y flujos.

No modifica el fichero, no ejecuta el proceso y no llama a servicios externos. Todo se hace en local.

## Herramientas previstas

| Herramienta | Descripción | Estado |
|---|---|---|
| `validate_bpmn` | Valida un BPMN 2.0 como se describe arriba. | Disponible (v0.1) |
| `lint_bpmn` | Buenas prácticas: nombres de tareas, gateways sin salida, eventos sin etiqueta. | Planificada (v0.2) |
| `validate_dmn` | Valida un DMN y detecta reglas solapadas o huecos en la tabla. | Planificada (v0.3) |
| `evaluate_dmn` | Evalúa una decisión con datos de entrada de prueba. | Planificada (v0.4) |
| `summarize_process` | Resume un proceso: actividades, decisiones y caminos posibles. | Planificada |

## Estructura del proyecto

| Ruta | Para qué sirve |
|---|---|
| `src/validate.ts` | La lógica de validación. Es código puro: recibe texto XML y devuelve el resultado, sin depender de MCP. Es la parte que más crecerá. |
| `src/index.ts` | El servidor MCP. Registra `validate_bpmn` y lo expone por entrada/salida estándar (stdio) para que Claude pueda llamarlo. |
| `test/validate.test.ts` | Pruebas automatizadas de cada regla de validación, con ejemplos válidos e inválidos. |
| `dist/` | Código JavaScript generado al compilar. No se sube al repo. |
| `package.json` | Dependencias y scripts (`build`, `start`, `test`). |
| `tsconfig.json` | Configuración del compilador de TypeScript. |

## Roadmap

- [x] **v0.1**: servidor MCP por stdio con `validate_bpmn` y pruebas automatizadas.
- [ ] **v0.2**: `lint_bpmn` con reglas configurables.
- [ ] **v0.3**: `validate_dmn` y detección de solapamientos.
- [ ] **v0.4**: `evaluate_dmn` con casos de prueba en JSON.
- [ ] **v1.0**: documentación completa, ejemplos y publicación en el registro de MCP.

## Requisitos

- Node.js 20 o superior.
- Claude Desktop o Claude Code, para usarlo desde un asistente.

## Instalación

```bash
git clone https://github.com/jesusperezpastor-es/bpmn-dmn-mcp.git
cd bpmn-dmn-mcp
npm install
npm test
```

`npm test` compila el TypeScript y ejecuta las pruebas con el runner integrado de Node.js. Si todas pasan, el código está listo para usarse.

## Cómo usarlo

### 1. Conectarlo a Claude Desktop

Tras `npm install`, añade el servidor al fichero de configuración de Claude Desktop. En Windows está en `%APPDATA%\Claude\claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "bpmn-dmn": {
      "command": "node",
      "args": ["C:\\ruta\\a\\bpmn-dmn-mcp\\dist\\src\\index.js"]
    }
  }
}
```

Reinicia Claude Desktop. La herramienta `validate_bpmn` aparecerá disponible en el chat.

### 2. Validar un modelo

Adjunta tu fichero `.bpmn` en el chat (o pega su contenido) y pide algo como:

> Valida este modelo BPMN con la herramienta de validación y explícame los errores en lenguaje sencillo.

Claude llamará a `validate_bpmn` y te devolverá un resultado como este (abreviado):

```json
{
  "valid": false,
  "errors": [
    {
      "severity": "error",
      "elementId": "F2",
      "message": "El flujo \"F2\" referencia \"End2\" en targetRef, pero ese elemento no existe."
    }
  ],
  "warnings": [],
  "stats": { "processes": 1, "flowNodes": 3, "sequenceFlows": 2 }
}
```

Con ese resultado, Claude puede explicarte qué elemento revisar y proponerte la corrección en el propio XML.

### 3. Qué esperar de un resultado

- `valid: true` significa que no hay errores estructurales. Los avisos siguen siendo útiles, pero no bloquean.
- `elementId` indica el elemento afectado, para que lo localices en el modelo.
- `stats` sirve para comprobar rápidamente que el modelo tiene la forma que esperas.

## Limitaciones de la v0.1

- Solo valida estructura y referencias. No comprueba buenas prácticas de modelado ni el comportamiento del proceso.
- Solo acepta BPMN 2.0 en XML. No soporta DMN todavía.
- No se ha probado todavía en un equipo real: la primera ejecución de `npm test` es la validación pendiente.

## Contribuir

Las ideas, issues y pull requests son bienvenidos. Abre un issue antes de proponer cambios grandes. Trabajamos con ramas `feature/*` que se integran en `develop` y, desde ahí, en `main`.

## Licencia

MIT. Ver [LICENSE](LICENSE).

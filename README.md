# bpmn-dmn-mcp

Servidor [Model Context Protocol (MCP)](https://modelcontextprotocol.io) que permite a asistentes de IA (Claude Desktop, Claude Code, etc.) **leer, validar y verificar modelos BPMN 2.0 y DMN**.

> Estado: **v0.1.0**. Incluye `validate_bpmn`. La API de herramientas puede cambiar antes de la v1.0.

## Por qué

Los modelos de procesos y de decisiones contienen la lógica de negocio. Las herramientas habituales solo comprueban que el XML sea sintácticamente correcto; no detectan fallos de comportamiento, como tablas DMN con reglas solapadas o caminos del proceso que nunca se alcanzan. Este proyecto pretende cubrir esa brecha y exponerla a agentes de IA mediante MCP.

## Herramientas

| Herramienta | Descripción | Estado |
|---|---|---|
| `validate_bpmn` | Valida un BPMN 2.0: sintaxis XML, identificadores duplicados, referencias rotas entre flujos y nodos, incoherencias con el diagrama y presencia de evento de inicio. | Disponible (v0.1) |
| `lint_bpmn` | Buenas prácticas: nombres de tareas, gateways sin salida, eventos sin etiqueta. | Planificada (v0.2) |
| `validate_dmn` | Valida un DMN y detecta reglas solapadas o huecos en la tabla. | Planificada (v0.3) |
| `evaluate_dmn` | Evalúa una decisión con datos de entrada de prueba. | Planificada (v0.4) |
| `summarize_process` | Resume un proceso: actividades, decisiones, caminos posibles. | Planificada |

## Roadmap

- [x] **v0.1**: servidor MCP por stdio con `validate_bpmn` y pruebas automatizadas.
- [ ] **v0.2**: `lint_bpmn` con reglas configurables.
- [ ] **v0.3**: `validate_dmn` y detección de solapamientos.
- [ ] **v0.4**: `evaluate_dmn` con casos de prueba en JSON.
- [ ] **v1.0**: documentación completa, ejemplos y publicación en el registro de MCP.

## Requisitos

- Node.js 20 o superior (probado en Node 24).

## Instalación y pruebas

```bash
git clone https://github.com/jesusperezpastor-es/bpmn-dmn-mcp.git
cd bpmn-dmn-mcp
npm install
npm test
```

`npm test` compila el código TypeScript y ejecuta las pruebas con el runner integrado de Node.js.

## Configuración en Claude Desktop

Tras `npm install` y `npm run build`, añade el servidor al fichero de configuración de Claude Desktop (en Windows, `%APPDATA%\Claude\claude_desktop_config.json`):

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

Reinicia Claude Desktop y el servidor aparecerá con la herramienta `validate_bpmn`.

## Contribuir

Las ideas, issues y pull requests son bienvenidos. Abre un issue antes de proponer cambios grandes. Trabajamos con ramas `feature/*` que se integran en `develop` y, desde ahí, en `main`.

## Licencia

MIT. Ver [LICENSE](LICENSE).

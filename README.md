# bpmn-dmn-mcp

Servidor [Model Context Protocol (MCP)](https://modelcontextprotocol.io) que permite a asistentes de IA (Claude Desktop, Claude Code, etc.) **leer, validar y verificar modelos BPMN 2.0 y DMN**.

> Estado: **en fase inicial (v0.0.1)**. La API de herramientas puede cambiar.

## Por qué

Los modelos de procesos y de decisiones contienen la lógica de negocio. Las herramientas habituales solo comprueban que el XML sea sintácticamente correcto; no detectan fallos de comportamiento, como tablas DMN con reglas solapadas o caminos del proceso que nunca se alcanzan. Este proyecto pretende cubrir esa brecha y exponerla a agentes de IA mediante MCP.

## Herramientas previstas

| Herramienta | Descripción | Estado |
|---|---|---|
| `validate_bpmn` | Valida un BPMN 2.0 (sintaxis y referencias rotas). | Planificada |
| `lint_bpmn` | Buenas prácticas: nombres de tareas, gateways sin salida, eventos sin etiqueta. | Planificada |
| `validate_dmn` | Valida un DMN y detecta reglas solapadas o huecos en la tabla. | Planificada |
| `evaluate_dmn` | Evalúa una decisión con datos de entrada de prueba. | Planificada |
| `summarize_process` | Resume un proceso: actividades, decisiones, caminos posibles. | Planificada |

## Roadmap

- [ ] **v0.1**: servidor MCP mínimo con `validate_bpmn` y prueba de conexión desde Claude Desktop.
- [ ] **v0.2**: `lint_bpmn` con reglas configurables.
- [ ] **v0.3**: `validate_dmn` y detección de solapamientos.
- [ ] **v0.4**: `evaluate_dmn` con casos de prueba en JSON.
- [ ] **v1.0**: documentación completa, ejemplos y publicación en el registro de MCP.

## Instalación (provisional)

Aún no hay paquete publicado. Requisitos previstos: Node.js 20 o superior.

```bash
git clone https://github.com/<tu-usuario>/bpmn-dmn-mcp.git
cd bpmn-dmn-mcp
```

## Configuración en Claude Desktop (futuro)

```json
{
  "mcpServers": {
    "bpmn-dmn": {
      "command": "node",
      "args": ["/ruta/a/bpmn-dmn-mcp/dist/index.js"]
    }
  }
}
```

## Contribuir

Las ideas, issues y pull requests son bienvenidos. Abre un issue antes de proponer cambios grandes.

## Licencia

MIT. Ver [LICENSE](LICENSE).

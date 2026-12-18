#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { validateBpmn } from "./validate.js";

const server = new McpServer({
  name: "bpmn-dmn-mcp",
  version: "0.1.0",
});

server.registerTool(
  "validate_bpmn",
  {
    description:
      "Valida un modelo BPMN 2.0 en XML: sintaxis, identificadores duplicados, " +
      "referencias rotas entre flujos y nodos, e incoherencias con el diagrama. " +
      "Devuelve errores, avisos y estadísticas del modelo.",
    inputSchema: {
      xml: z.string().describe("Contenido completo del fichero .bpmn"),
    },
  },
  async ({ xml }) => {
    const result = validateBpmn(xml);
    return {
      content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
    };
  },
);

// stdout es el canal del protocolo MCP: cualquier log debe ir a stderr.
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("bpmn-dmn-mcp 0.1.0 listo (stdio)");

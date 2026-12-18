import { XMLParser, XMLValidator } from "fast-xml-parser";

export type Severity = "error" | "warning";

export interface ValidationIssue {
  severity: Severity;
  message: string;
  elementId?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  stats: {
    processes: number;
    flowNodes: number;
    sequenceFlows: number;
  };
}

type XmlObject = Record<string, unknown>;

/** Elementos BPMN que actúan como nodos del flujo (pueden tener incoming/outgoing). */
const FLOW_NODE_TAGS = new Set([
  "startEvent",
  "endEvent",
  "intermediateCatchEvent",
  "intermediateThrowEvent",
  "boundaryEvent",
  "task",
  "userTask",
  "serviceTask",
  "scriptTask",
  "businessRuleTask",
  "sendTask",
  "receiveTask",
  "manualTask",
  "callActivity",
  "subProcess",
  "adHocSubProcess",
  "transaction",
  "exclusiveGateway",
  "parallelGateway",
  "inclusiveGateway",
  "eventBasedGateway",
  "complexGateway",
]);

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  removeNSPrefix: true,
  parseAttributeValue: false,
  parseTagValue: false,
});

/** Recorre el árbol XML y devuelve cada elemento con su nombre local (sin prefijo). */
function* walk(value: unknown, name?: string): Generator<{ name: string; node: XmlObject }> {
  if (Array.isArray(value)) {
    for (const item of value) yield* walk(item, name);
    return;
  }
  if (value === null || typeof value !== "object") return;
  const node = value as XmlObject;
  if (name !== undefined) yield { name, node };
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("@_") || key === "#text") continue;
    yield* walk(child, key);
  }
}

/** Extrae los textos de un elemento como <incoming>F1</incoming>, en uno o varios. */
function textsOf(value: unknown): string[] {
  if (typeof value === "string") return [value.trim()];
  if (Array.isArray(value)) return value.flatMap(textsOf);
  if (value !== null && typeof value === "object") {
    const text = (value as XmlObject)["#text"];
    if (typeof text === "string") return [text.trim()];
  }
  return [];
}

/**
 * Valida un modelo BPMN 2.0 en XML.
 * Comprueba: sintaxis XML, identificadores duplicados, referencias rotas
 * (sourceRef, targetRef, incoming, outgoing, bpmnElement) y presencia de
 * process y de evento de inicio.
 */
export function validateBpmn(xml: string): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];
  const stats = { processes: 0, flowNodes: 0, sequenceFlows: 0 };
  const finish = (): ValidationResult => ({
    valid: errors.length === 0,
    errors,
    warnings,
    stats,
  });

  const syntax = XMLValidator.validate(xml);
  if (syntax !== true) {
    errors.push({
      severity: "error",
      message: `XML mal formado: ${syntax.err.msg} (línea ${syntax.err.line}, columna ${syntax.err.col}).`,
    });
    return finish();
  }

  const parsed = parser.parse(xml) as XmlObject;
  const root = parsed["definitions"];
  if (root === undefined) {
    errors.push({ severity: "error", message: "El elemento raíz debe ser bpmn:definitions." });
    return finish();
  }

  const ids = new Map<string, string>(); // id -> nombre del elemento
  const flows = new Map<string, XmlObject>(); // id -> sequenceFlow
  const flowNodes: { tag: string; node: XmlObject }[] = [];
  const processes: XmlObject[] = [];
  const diagramRefs: { owner: string; ref: string }[] = [];

  for (const { name, node } of walk(root, "definitions")) {
    const id = node["@_id"];
    if (typeof id === "string") {
      const previous = ids.get(id);
      if (previous !== undefined) {
        errors.push({
          severity: "error",
          elementId: id,
          message: `Identificador duplicado "${id}" (aparece como ${previous} y como ${name}).`,
        });
      } else {
        ids.set(id, name);
      }
    }
    if (name === "process") processes.push(node);
    if (name === "sequenceFlow" && typeof id === "string") flows.set(id, node);
    if (FLOW_NODE_TAGS.has(name)) flowNodes.push({ tag: name, node });
    if ((name === "BPMNShape" || name === "BPMNEdge") && typeof node["@_bpmnElement"] === "string") {
      diagramRefs.push({ owner: typeof id === "string" ? id : name, ref: node["@_bpmnElement"] });
    }
  }

  stats.processes = processes.length;
  stats.flowNodes = flowNodes.length;
  stats.sequenceFlows = flows.size;

  if (processes.length === 0) {
    errors.push({ severity: "error", message: "No se encontró ningún elemento bpmn:process." });
  } else if (!flowNodes.some((f) => f.tag === "startEvent")) {
    warnings.push({ severity: "warning", message: "El modelo no tiene ningún evento de inicio (startEvent)." });
  }

  // Cada sequenceFlow debe apuntar a elementos existentes.
  for (const [id, flow] of flows) {
    for (const attr of ["@_sourceRef", "@_targetRef"] as const) {
      const ref = flow[attr];
      if (typeof ref !== "string") {
        errors.push({
          severity: "error",
          elementId: id,
          message: `El flujo "${id}" no tiene ${attr.slice(2)}.`,
        });
      } else if (!ids.has(ref)) {
        errors.push({
          severity: "error",
          elementId: id,
          message: `El flujo "${id}" referencia "${ref}" en ${attr.slice(2)}, pero ese elemento no existe.`,
        });
      }
    }
  }

  // incoming/outgoing de cada nodo deben citar flujos existentes y coherentes.
  for (const { node } of flowNodes) {
    const id = typeof node["@_id"] === "string" ? node["@_id"] : undefined;
    const label = id ?? "(sin id)";

    for (const flowId of textsOf(node["incoming"])) {
      const flow = flows.get(flowId);
      if (flow === undefined) {
        errors.push({
          severity: "error",
          elementId: id,
          message: `El elemento "${label}" declara incoming "${flowId}", que no es un sequenceFlow.`,
        });
      } else if (flow["@_targetRef"] !== id) {
        warnings.push({
          severity: "warning",
          elementId: id,
          message: `El elemento "${label}" declara incoming "${flowId}", pero ese flujo apunta a otro elemento.`,
        });
      }
    }

    for (const flowId of textsOf(node["outgoing"])) {
      const flow = flows.get(flowId);
      if (flow === undefined) {
        errors.push({
          severity: "error",
          elementId: id,
          message: `El elemento "${label}" declara outgoing "${flowId}", que no es un sequenceFlow.`,
        });
      } else if (flow["@_sourceRef"] !== id) {
        warnings.push({
          severity: "warning",
          elementId: id,
          message: `El elemento "${label}" declara outgoing "${flowId}", pero ese flujo sale de otro elemento.`,
        });
      }
    }
  }

  // Las formas del diagrama (BPMNShape/BPMNEdge) deben apuntar a elementos del proceso.
  for (const { owner, ref } of diagramRefs) {
    if (!ids.has(ref)) {
      errors.push({
        severity: "error",
        elementId: owner,
        message: `El diagrama referencia "${ref}" (bpmnElement) en "${owner}", pero ese elemento no existe.`,
      });
    }
  }

  return finish();
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { validateBpmn } from "../src/validate.js";

const VALID = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL" id="Defs" targetNamespace="http://example.org">
  <bpmn:process id="P1" isExecutable="true">
    <bpmn:startEvent id="Start" name="Inicio">
      <bpmn:outgoing>F1</bpmn:outgoing>
    </bpmn:startEvent>
    <bpmn:task id="T1" name="Revisar">
      <bpmn:incoming>F1</bpmn:incoming>
      <bpmn:outgoing>F2</bpmn:outgoing>
    </bpmn:task>
    <bpmn:endEvent id="End" name="Fin">
      <bpmn:incoming>F2</bpmn:incoming>
    </bpmn:endEvent>
    <bpmn:sequenceFlow id="F1" sourceRef="Start" targetRef="T1" />
    <bpmn:sequenceFlow id="F2" sourceRef="T1" targetRef="End" />
  </bpmn:process>
</bpmn:definitions>`;

test("un modelo válido no produce errores ni avisos", () => {
  const result = validateBpmn(VALID);
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.warnings, []);
  assert.deepEqual(result.stats, { processes: 1, flowNodes: 3, sequenceFlows: 2 });
});

test("XML mal formado se marca como error de sintaxis", () => {
  const result = validateBpmn(VALID.replace("</bpmn:definitions>", ""));
  assert.equal(result.valid, false);
  assert.ok(result.errors[0]?.message.includes("mal formado"));
});

test("un targetRef inexistente se detecta", () => {
  const result = validateBpmn(VALID.replace('targetRef="End"', 'targetRef="Fin"'));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.message.includes('"Fin"')));
});

test("los identificadores duplicados se detectan", () => {
  const result = validateBpmn(VALID.replace('id="T1"', 'id="Start"'));
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.message.includes("duplicado")));
});

test("un incoming que no es un sequenceFlow se detecta", () => {
  const result = validateBpmn(
    VALID.replace("<bpmn:incoming>F1</bpmn:incoming>", "<bpmn:incoming>F9</bpmn:incoming>"),
  );
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.message.includes('"F9"')));
});

test("un modelo sin process es inválido", () => {
  const result = validateBpmn('<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"/>');
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.message.includes("bpmn:process")));
});

test("un modelo sin evento de inicio genera aviso, no error", () => {
  const xml = VALID.replace('<bpmn:startEvent id="Start" name="Inicio">', '<bpmn:task id="Start" name="Inicio">')
    .replace("</bpmn:startEvent>", "</bpmn:task>");
  const result = validateBpmn(xml);
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some((w) => w.message.includes("startEvent")));
});

test("una forma del diagrama que apunta a un elemento inexistente se detecta", () => {
  const xml = VALID.replace(
    "</bpmn:definitions>",
    `<bpmndi:BPMNDiagram id="D"><bpmndi:BPMNPlane id="PL" bpmnElement="P1">` +
      `<bpmndi:BPMNShape id="S1" bpmnElement="Ghost"/></bpmndi:BPMNPlane></bpmndi:BPMNDiagram></bpmn:definitions>`,
  );
  const result = validateBpmn(xml);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.message.includes('"Ghost"')));
});

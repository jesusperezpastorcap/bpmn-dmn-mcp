# bpmn-dmn-mcp

Valida y analiza modelos **BPMN 2.0** y tablas de decisión **DMN** directamente en Claude.

Adjunta un fichero `.bpmn` o `.dmn` al chat y Claude te explica si está bien construido, qué reglas incumple, o qué resultado daría para unos datos concretos.

> **v0.4.0** • Sin dependencias externas • Solo Node.js 20+

---

## 🚀 Instalación rápida

### 1️⃣ Descarga el proyecto

```bash
git clone https://github.com/jesusperezpastor-es/bpmn-dmn-mcp.git
cd bpmn-dmn-mcp
```

### 2️⃣ Ejecuta el setup

**Windows:**
```powershell
.\setup.bat
```

**macOS/Linux:**
```bash
./setup.sh
```

El script:
- ✅ Instala Node.js si falta
- ✅ Registra el servidor MCP en Claude
- ✅ Hace backup de la configuración anterior

### 3️⃣ Reinicia Claude

**Para Claude Desktop:**
- Cierra Claude completamente (desde la bandeja del sistema)
- Reabre Claude
- ¡Las herramientas aparecerán en el chat! 🎉

**Para Claude Code (VS Code):**
- Recarga la extensión de Claude Code en VS Code
- Abre un chat nuevo
- ¡Las herramientas aparecerán automáticamente! 🎉

---

## 💡 Uso

### Obtener un score (NUEVO)

```
Adjunta tu_proceso.bpmn al chat y escribe:

"Dame un score detallado de este proceso y dime cómo mejorarlo a 100"
```

Claude usará `score_bpmn` y te mostrará:
- 📊 Score 0-100 con desglose por categorías
- 🎯 Exactamente qué arreglar y cómo
- ✅ Pasos para llegar a puntuación perfecta

**Para DMN:**
```
"Dame un score de esta tabla de decisión"
```

### Validar un proceso BPMN

```
"Valida este proceso BPMN y explícame los errores"
```

Te mostrará errores estructurales y críticos.

### Revisar buenas prácticas

```
"Revisa este proceso con el linter"
```

Te mostrará problemas de nombres, condiciones, alcanzabilidad, etc.

### Entender un proceso

```
"Resume este proceso: quién participa, qué decisiones tiene y por qué caminos puede terminar"
```

### Validar una tabla de decisión

```
"Comprueba esta tabla DMN. Los valores posibles de cliente son VIP, Estándar y Empresa"
```

Claude detectará solapamientos y huecos.

### Evaluar una decisión

```
"Con esta tabla de descuentos, ¿qué descuento da un cliente VIP con 1.200€?"
```

---

## 📚 Las 7 herramientas

| Herramienta | Qué hace | Entrada | Salida |
|---|---|---|---|
| **`score_bpmn`** ⭐ | **Score 0-100 con mejoras** | XML del BPMN | Score detallado por categoría + recomendaciones |
| **`score_dmn`** ⭐ | **Score 0-100 de tabla** | XML del DMN + dominios | Score detallado + completitud y calidad |
| `validate_bpmn` | Verifica estructura | XML del BPMN | Errores y avisos |
| `lint_bpmn` | Revisa buenas prácticas | XML del BPMN | Hallazgos con regla |
| `summarize_process` | Resume el proceso | XML del BPMN | Markdown con resumen |
| `validate_dmn` | Verifica tabla de decisión | XML del DMN + dominios | Errores, solapamientos, huecos |
| `evaluate_dmn` | Evalúa una decisión | XML del DMN + valores | Reglas que coinciden y resultado |

---

## ⚠️ Requisitos

- **Node.js 20 o superior** ([descargar](https://nodejs.org))
- **Claude Desktop** o **Claude Code** (cualquiera funciona)

---

## ❓ Problemas comunes

### "Node.js no se reconoce"

Instala Node.js desde https://nodejs.org y abre una terminal nueva.

### "El setup dice que Claude Desktop no está instalado"

Es normal si solo tienes **Claude Code**. El script continúa y puedes registrar el MCP con:

**Windows:**
```powershell
.\install-claude-code.bat
```

**macOS/Linux:**
```bash
./install-claude-code.sh
```

### "Las herramientas no aparecen"

**Claude Desktop:** Cierra completamente Claude (desde la bandeja del sistema) y reabre.

**Claude Code:** Recarga la extensión en VS Code y abre un chat nuevo.

### Desinstalar

```bash
npm run remove
```

O manualmente:
```bash
claude mcp remove bpmn-dmn
```

---

## 📖 Más información

- **Instalación detallada:** ver [SETUP.md](SETUP.md)
- **Desarrollo técnico:** ver [TECHNICAL.md](TECHNICAL.md)
- **Ejemplos:** carpeta `examples/`

---

## 📄 Licencia

MIT

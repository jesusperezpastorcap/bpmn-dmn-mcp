# Guía de instalación

## ⚡ Instalación rápida (3 pasos)

### 1. Descarga el proyecto

```bash
git clone https://github.com/jesusperezpastor-es/bpmn-dmn-mcp.git
cd bpmn-dmn-mcp
```

### 2. Ejecuta el setup

**Windows:**
```powershell
.\setup.bat
```

**macOS/Linux:**
```bash
./setup.sh
```

### 3. Reinicia Claude

- Cierra Claude completamente
- Reabre Claude
- ¡Listo! 🎉

---

## 🔧 Instalación manual (Claude Desktop)

Si prefieres hacerlo a mano:

1. Abre el fichero de configuración:
   - **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`
   - **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
   - **Linux:** `~/.config/Claude/claude_desktop_config.json`

2. Añade esta entrada dentro de `mcpServers`:

   ```json
   {
     "mcpServers": {
       "bpmn-dmn": {
         "command": "node",
         "args": ["/ruta/completa/bpmn-dmn-mcp/src/index.js"]
       }
     }
   }
   ```

3. Guarda el fichero y reinicia Claude

---

## 🧑‍💻 Para Claude Code

```bash
claude mcp add bpmn-dmn -- node "/ruta/completa/bpmn-dmn-mcp/src/index.js"
```

Verifica con:
```bash
claude mcp list
```

---

## ❓ Problemas comunes

### "Node.js no se reconoce"

Instala Node.js desde https://nodejs.org y abre una terminal nueva.

### "El setup dice que Claude Desktop no está instalado"

Es normal si solo tienes Claude Code. El script continúa y puedes usar `claude mcp add` arriba.

### "Las herramientas no aparecen"

1. Cierra completamente Claude (desde la bandeja del sistema)
2. Reabre Claude
3. Verifica con `claude mcp list` (Claude Code)

### "Desinstalar"

```bash
npm run remove
```

O manualmente: elimina la entrada `"bpmn-dmn"` del fichero de configuración.

---

## ✅ Verificación

Una vez instalado, verifica que funciona:

```bash
npm test
```

Debes ver `# fail 0` al final.

---

## 📖 Siguiente paso

Lee [README.md](README.md) para ver cómo usar las herramientas.

# zyra_chat

Sistema de chat de rol para FiveM con interfaz propia (NUI en Vue 2), comandos de rol y sugerencias de comando.

## Funciones verificadas

- Chat en pantalla con mensajes de jugador, mensajes de sistema y alertas.
- Comandos de rol: `/me`, `/do`, `/intentar`, `/yo`, `/estado`, `/dados`, `/suerte`, `/ooc` (alias `/b`), `/twt`, `/anontwt`, `/t`, `/g`, `/s`, `/msg` y `/pm` (respuesta con `/r`), `/ayuda`, `/reportar`, `/id`, `/entorno` y `/forzar` (envían alertas de policía).
- Comando cliente `/clean` para limpiar el chat y tecla `T` (acción `openchat`) para abrirlo.
- Sugerencias de comando (autocompletado) y ajustes de color y tema en la interfaz.
- Sonido de aviso (`html/pop.ogg`).
- Eventos compatibles con los de `chat` estándar: `chat:addMessage`, `chat:addSuggestion`, `chat:addSuggestions`, `chat:removeSuggestion`, `chat:clear`, `chatMessage`, `chat:addTemplate`.
- Textos localizados en `locales/zyra.lua` (es, en, fr, de, pt, it).

## Tecnologias y dependencias

- Lua (FiveM, `fx_version 'cerulean'`, `game 'gta5'`).
- Dependencia declarada en `fxmanifest.lua`: `qb-core`. Los comandos se registran con `QBCore.Commands.Add` y el cliente obtiene el núcleo con `exports['qb-core']:GetCoreObject()`.
- Interfaz: Vue 2 cargado desde `cdn.jsdelivr.net`, Font Awesome desde `cdnjs.cloudflare.com` y la fuente DM Sans desde Google Fonts. El cliente necesita acceso a internet para estos recursos.
- Fuentes Evogria incluidas en `html/fonts/`.

## Prerrequisitos

- Servidor FiveM con `qb-core` iniciado antes de este recurso.

## Instalacion

1. Copia la carpeta `zyra_chat` en tu directorio `resources`.
2. En `server.cfg`, asegúrate de que `qb-core` esté antes de `zyra_chat`:

```cfg
ensure qb-core
ensure zyra_chat
```

3. Si tienes otro recurso de chat activo (por ejemplo el `chat` estándar), desactívalo para no tener dos interfaces de chat. Pendiente: no he comprobado qué ocurre si conviven.

No hay SQL que importar.

## Configuracion

- `configs/config.lua`: `Config.Language` (`'es'` por defecto; valores admitidos: `es`, `en`, `fr`, `de`, `pt`, `it`) y `Config.OnlyFirstname`. Se carga en cliente y servidor.
- `html/config.js`: `window.CONFIG` con `defaultTemplateId`, `fadeTimeout` (7000 ms) y `suggestionLimit` (5).
- `html/config.default.js`: valores por defecto que se cargan antes que `config.js`.

## Uso

- Escribe `/` en el chat para ver las sugerencias de comandos.
- Tecla `T` para abrir el chat.

## Estructura

- `clientside/`: lógica de cliente, comandos de cliente y eventos de chat.
- `serverside/`: comandos de rol y manejo de mensajes en servidor.
- `html/`: interfaz NUI (`index.html`, `App.js`, `Message.js`, `Suggestions.js`, `Settings.js`, `ColorWheel.js`).
- `configs/`: configuración compartida.
- `locales/`: textos por idioma.

## Estado

- No he podido probar el recurso en un servidor FiveM. La instalación no está verificada.
- `html/vue.min.js` está en la carpeta pero no se usa: `index.html` carga Vue desde el CDN y el archivo no figura en `files` del manifest.
- `App.js` define `language: 'es'` de forma fija en varios puntos. Pendiente: comprobar si la interfaz respeta `Config.Language` o solo el texto del servidor.
- `locales/zyra.lua` define un alias `Locales['ks']` que apunta a español. Pendiente: confirmar si es intencionado.
- `index.css` (raíz del recurso) está vacío y no se referencia en el manifest.

## Licencia

La licencia de este recurso no está definida por el propietario. Hasta que se publique un archivo de licencia, no se conceden derechos de uso, copia o redistribución más allá de lo que el propietario autorice.

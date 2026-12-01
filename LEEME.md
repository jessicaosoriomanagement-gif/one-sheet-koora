# KOORA — One Sheet

Página web autocontenida (HTML + assets). No depende de ninguna cuenta: quien la tenga la puede publicar.

## Publicarla (gratis, a nombre de KOORA)

**Opción recomendada — GitHub Pages (con números automáticos)**
1. Crear una cuenta de GitHub para KOORA/su equipo → *New repository* (público) → subir **todo el contenido de esta carpeta** (incluida la carpeta oculta `.github`).
2. *Settings → Pages → Source: Deploy from branch → main / root*. En 1 minuto queda en `https://<usuario>.github.io/<repo>/`.
3. (Opcional) Dominio propio, p. ej. `onesheet.soykoora.com`, en *Settings → Pages → Custom domain*.

**Opción rápida — Netlify Drop:** arrastrar la carpeta a https://app.netlify.com/drop. Funciona igual, pero sin la actualización automática.

## Números automáticos

Los números salen de `stats.json` y el Top 5 de Spotify de `top5.json`. Un proceso de GitHub (`.github/workflows/update-stats.yml`) corre **todos los días** y los actualiza.

**Top 5 de Spotify:** 100 % automático, sin configurar nada (canciones, portadas y adelantos de 30 s).


| Plataforma | Cómo se actualiza | Qué hay que configurar (Settings → Secrets → Actions) |
|---|---|---|
| YouTube | Automático (API oficial) | `YT_API_KEY` — clave gratis de Google Cloud con "YouTube Data API v3" activada |
| Instagram | Automático si es cuenta profesional | `IG_USER_ID` + `IG_TOKEN` (Instagram Graph API) |
| TikTok | Automático solo con app aprobada por TikTok | `TIKTOK_TOKEN` |
| Spotify oyentes mensuales | **Manual** — Spotify no ofrece este dato por API | — |

Para poner un número a mano: pestaña **Actions → Actualizar números → Run workflow** y escribir el número (Spotify, TikTok o Instagram). También se puede editar `stats.json` directamente en GitHub.
Si una fuente falla, se conserva el último número (nunca muestra 0).

## Editar contenido

Todo lo editable está al inicio del `<script>` de `index.html`, en el objeto `DATA`:
redes (`socials`, incluye la foto de perfil de cada una en `avatar`), contacto (`contact`), lanzamientos (`releases`), shows (`shows`) y secciones del menú flotante (`sections`).
Para cambiar las fotos de perfil de Instagram/TikTok: poner la imagen en `assets/` y cambiar su `avatar`.
Para un lanzamiento nuevo: copiar un bloque de `releases`, cambiar título, fecha, cover (`assets/`), ID de Spotify (lo que va después de `/track/` en el link) e ID de YouTube (lo que va después de `v=`).

## Notas
- El tagline **OKKK** (Iconic, 1:49–1:55) suena al tocar "Toca para entrar": los navegadores no dejan sonar audio sin un toque previo. También se puede repetir desde el botón de ecualizador de la bandeja.
- Top 5: suena un adelanto de 30 s al tocar el cover, sin salir de la página. Lanzamientos: reproductor de Spotify (completo si la persona tiene sesión en Spotify).
- Videos: se ven dentro de la página **cuando está publicada en internet**. Si se abre el archivo desde el computador (doble clic), YouTube bloquea el video (Error 153) y la página ofrece abrirlo en YouTube.
- Abrir `index.html` con doble clic funciona, pero para ver los números de `stats.json` hay que publicarla (o servirla localmente).

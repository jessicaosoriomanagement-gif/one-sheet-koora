// Actualiza stats.json con APIs oficiales. Solo reemplaza lo que logra leer;
// si una fuente falla, conserva el número anterior (nunca deja la página en 0).
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../stats.json', import.meta.url);
const stats = JSON.parse(await readFile(FILE, 'utf8'));
const env = process.env;
let changed = false;
const set = (k, v) => { if (Number.isFinite(v) && v > 0 && v !== stats[k]) { console.log(`${k}: ${stats[k]} -> ${v}`); stats[k] = v; changed = true; } };

// YouTube — YouTube Data API v3 (clave gratuita). Secret: YT_API_KEY
if (env.YT_API_KEY) {
  try {
    const id = env.YT_CHANNEL_ID || 'UC8sXxurjdxZMZE9iWDlzJIw';
    const r = await fetch(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${id}&key=${env.YT_API_KEY}`);
    const j = await r.json();
    set('youtube', Number(j.items?.[0]?.statistics?.subscriberCount));
  } catch (e) { console.warn('YouTube:', e.message); }
}

// Instagram — Instagram Graph API (cuenta profesional + token). Secrets: IG_USER_ID, IG_TOKEN
if (env.IG_USER_ID && env.IG_TOKEN) {
  try {
    const r = await fetch(`https://graph.facebook.com/v21.0/${env.IG_USER_ID}?fields=followers_count&access_token=${env.IG_TOKEN}`);
    const j = await r.json();
    set('instagram', Number(j.followers_count));
  } catch (e) { console.warn('Instagram:', e.message); }
}

// TikTok — TikTok Display API (app aprobada + token del usuario). Secret: TIKTOK_TOKEN
if (env.TIKTOK_TOKEN) {
  try {
    const r = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=follower_count', { headers: { Authorization: `Bearer ${env.TIKTOK_TOKEN}` } });
    const j = await r.json();
    set('tiktok', Number(j.data?.user?.follower_count));
  } catch (e) { console.warn('TikTok:', e.message); }
}

// Spotify "oyentes mensuales" no tiene API oficial: se edita a mano en stats.json
// (o con el formulario "Run workflow" de GitHub, campo spotify_monthly).
if (env.SPOTIFY_MONTHLY) set('spotifyMonthly', Number(env.SPOTIFY_MONTHLY));
if (env.MANUAL_TIKTOK) set('tiktok', Number(env.MANUAL_TIKTOK));
if (env.MANUAL_INSTAGRAM) set('instagram', Number(env.MANUAL_INSTAGRAM));

if (changed) {
  stats.updated = new Date().toISOString().slice(0, 10);
  await writeFile(FILE, JSON.stringify(stats, null, 2) + '\n');
  console.log('stats.json actualizado');
} else console.log('Sin cambios');

// ---- Top 5 de Spotify (portadas + adelantos de 30 s) → top5.json ----
try {
  const ARTIST = '3mWID7rld1CKPADQLJnqQI';
  const html = await (await fetch(`https://open.spotify.com/embed/artist/${ARTIST}`)).text();
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  const list = JSON.parse(m[1]).props.pageProps.state.data.entity.trackList.slice(0, 5);
  const tracks = [];
  for (const t of list) {
    const id = t.uri.split(':').pop();
    const o = await (await fetch(`https://open.spotify.com/oembed?url=https://open.spotify.com/track/${id}`)).json();
    tracks.push({
      id, title: t.title, artists: t.subtitle.replace(/ /g, ' '),
      cover: o.thumbnail_url.replace(/https:\/\/image-cdn-[a-z]+\.spotifycdn\.com\/image\//, 'https://i.scdn.co/image/').replace('00001e02', '0000b273'),
      preview: t.audioPreview?.url || ''
    });
  }
  if (tracks.length === 5 && tracks.every(t => t.preview)) {
    const TOP = new URL('../top5.json', import.meta.url);
    const old = await readFile(TOP, 'utf8').catch(() => '');
    const next = JSON.stringify({ updated: new Date().toISOString().slice(0, 10), tracks }, null, 2) + '\n';
    let oldTracks = null; try { oldTracks = JSON.parse(old).tracks; } catch {}
    if (JSON.stringify(oldTracks) !== JSON.stringify(tracks)) {
      await writeFile(TOP, next); console.log('top5.json actualizado:', tracks.map(t => t.title).join(', '));
    } else console.log('Top 5 sin cambios');
  }
} catch (e) { console.warn('Top 5:', e.message); }

// Mes Podcasts : bibliothèque + lecteur, sans dépendance ni étape de build.

/* ================= Icônes ================= */
const P = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = {
  play: P("M8 5.1v13.8c0 .8.9 1.3 1.6.8l10.4-6.9c.6-.4.6-1.2 0-1.6L9.6 4.3C8.9 3.8 8 4.3 8 5.1z"),
  pause: P("M6 5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1zm7 0a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-3a1 1 0 0 1-1-1z"),
  back: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/><text x="12" y="16" font-size="6.4" font-weight="700" text-anchor="middle" font-family="system-ui,sans-serif">15</text></svg>`,
  fwd: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2l5 4-5 4V7a6 6 0 1 0 6 6h2a8 8 0 1 1-8-8z"/><text x="12" y="16" font-size="6.4" font-weight="700" text-anchor="middle" font-family="system-ui,sans-serif">30</text></svg>`,
  prev: P("M6 6h2v12H6zm3.5 6 8.5 6V6z"),
  next: P("M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"),
  "play-circle": P("M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-2 14.5v-9l6 4.5-6 4.5z"),
  library: P("M4 4h2v16H4zm4 0h2v16H8zm4.5.6 1.9-.6 5 15.3-1.9.6z"),
  device: P("M7 1h10a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2zm0 4v14h10V5z"),
  moon: P("M12.3 2a9.5 9.5 0 1 0 9.7 11.8A7.5 7.5 0 0 1 12.3 2z"),
  share: P("M12 2l4 4-1.4 1.4L13 5.8V15h-2V5.8L9.4 7.4 8 6zM5 10h3v2H6v8h12v-8h-2v-2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V11a1 1 0 0 1 1-1z"),
  more: P("M5 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm7 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"),
  chevron: P("M15.4 4.6 14 3.2 5.2 12l8.8 8.8 1.4-1.4L8 12z"),
  plus: P("M11 4h2v7h7v2h-7v7h-2v-7H4v-2h7z"),
  check: P("M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"),
  download: P("M11 3h2v10.2l3.6-3.6L18 11l-6 6-6-6 1.4-1.4 3.6 3.6zM5 19h14v2H5z"),
  heart: P("M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 4.5 6.7 4.5c2.2 0 3.6 1.2 4.3 2.4h2c.7-1.2 2.1-2.4 4.3-2.4 3.8 0 5.8 4.1 4.3 7.4C19.5 16.4 12 21 12 21z"),
  "heart-o": P("M16.5 4.5c-2 0-3.5 1-4.5 2.4-1-1.4-2.5-2.4-4.5-2.4C3.4 4.5 1.3 8.7 2.6 12c1.9 4.5 9.4 9 9.4 9s7.5-4.5 9.4-9c1.3-3.3-.8-7.5-4.9-7.5zm2.9 6.8C18 14.6 13.4 17.9 12 18.8c-1.4-.9-6-4.2-7.4-7.5-.8-2 .4-4.8 2.9-4.8 1.6 0 2.7 1 3.4 2.3h2.2c.7-1.3 1.8-2.3 3.4-2.3 2.5 0 3.7 2.8 2.9 4.8z"),
  playlist: P("M3 5h13v2H3zm0 4h13v2H3zm0 4h9v2H3zm14 0v6.3a2.5 2.5 0 1 0 2 2.4V15h3v-2z"),
  people: P("M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-3.3 0-7 1.6-7 4v3h14v-3c0-2.4-3.7-4-7-4zm7.5-2.1A3.5 3.5 0 1 0 16 4a5.5 5.5 0 0 1 0 6.9zM18 13.3c1.6.8 3 2 3 3.7v3h2v-3c0-1.8-2.2-3.2-5-3.7z"),
  close: P("M18.3 5.7 16.9 4.3 12 9.2 7.1 4.3 5.7 5.7 10.6 12l-4.9 4.9 1.4 1.4 4.9-4.9 4.9 4.9 1.4-1.4-4.9-4.9z"),
  mic: P("M12 2a3.5 3.5 0 0 0-3.5 3.5v6a3.5 3.5 0 0 0 7 0v-6A3.5 3.5 0 0 0 12 2zM6 11a6 6 0 0 0 5 5.9V20H8v2h8v-2h-3v-3.1a6 6 0 0 0 5-5.9h-2a4 4 0 0 1-8 0z"),
};
const icon = (name, cls = "ic") => `<span class="${cls}">${ICONS[name]}</span>`;
function paintIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = ICONS[el.dataset.icon]; });
}

/* ================= Utilitaires ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (t) => {
  if (!isFinite(t) || t < 0) t = 0;
  t = Math.floor(t);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}`;
};
const fmtLong = (t) => {
  t = Math.max(0, Math.round(t / 60));
  if (t < 60) return `${t} min`;
  const h = Math.floor(t / 60), m = t % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
};
const fmtSize = (b) => (b > 1e9 ? `${(b / 1e9).toFixed(1)} Go` : `${Math.round(b / 1e6)} Mo`);
let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
}

/* ================= Stockage : progression ================= */
const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
};
let progress = LS.get("progress", {}); // id -> { pos, dur, done, at }
const saveProgress = () => LS.set("progress", progress);
function prog(id) { return progress[id] || { pos: 0, dur: 0, done: false, at: 0 }; }
function setProg(id, patch) { progress[id] = { ...prog(id), ...patch, at: Date.now() }; saveProgress(); }

/* ================= Pochettes ================= */
const artCache = new Map();
function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; }
function generatedArt(title) {
  if (artCache.has(title)) return artCache.get(title);
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  const h = hash(title) % 360;
  const grd = g.createLinearGradient(0, 0, 512, 512);
  grd.addColorStop(0, `hsl(${h} 75% 55%)`);
  grd.addColorStop(1, `hsl(${(h + 50) % 360} 70% 30%)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, 512, 512);
  const initials = title.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "♪";
  g.fillStyle = "rgba(255,255,255,.92)";
  g.font = "700 190px -apple-system, system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(initials, 256, 270);
  const url = c.toDataURL("image/png");
  artCache.set(title, url);
  return url;
}
const artOf = (show) => show.cover || generatedArt(show.title);
const epArt = (ep, show) => ep.cover || artOf(show);

/* ================= Bibliothèque ================= */
let shows = [];          // podcasts publiés (library.json, généré depuis audio/)
const index = new Map(); // id épisode -> { ep, show }

function rebuildIndex() {
  index.clear();
  for (const s of shows) for (const ep of s.episodes) index.set(ep.id, { ep, show: s });
}
const findShow = (id) => shows.find((s) => s.id === id);

async function loadLibrary() {
  try {
    const r = await fetch("library.json", { cache: "no-cache" });
    if (!r.ok) throw new Error(r.status);
    const data = await r.json();
    shows = (data.shows || []).map((s) => ({ ...s, episodes: s.episodes || [] }));
  } catch {
    shows = [];
  }
}

/* ================= Playlists (enregistrées sur cet appareil) ================= */
const FAV = "fav";
let playlists = LS.get("playlists", null) || [{ id: FAV, name: "Favoris", items: [] }];
if (!playlists.some((p) => p.id === FAV)) playlists.unshift({ id: FAV, name: "Favoris", items: [] });
const savePlaylists = () => LS.set("playlists", playlists);
const findPlaylist = (id) => playlists.find((p) => p.id === id);
const plItems = (pl) => pl.items.filter((id) => index.has(id)); // ignore les épisodes retirés du site
const isFav = (id) => findPlaylist(FAV).items.includes(id);

function toggleFav(id) {
  const fav = findPlaylist(FAV);
  if (isFav(id)) { fav.items = fav.items.filter((x) => x !== id); toast("Retiré des favoris"); }
  else { fav.items.push(id); toast("Ajouté aux favoris"); }
  savePlaylists();
  updateFavButton();
  render();
}
function addToPlaylist(plId, epId) {
  const pl = findPlaylist(plId);
  if (!pl) return;
  if (pl.items.includes(epId)) return toast(`Déjà dans « ${pl.name} »`);
  pl.items.push(epId);
  savePlaylists();
  toast(`Ajouté à « ${pl.name} »`);
  updateFavButton();
  render();
}
function removeFromPlaylist(plId, epId) {
  const pl = findPlaylist(plId);
  pl.items = pl.items.filter((x) => x !== epId);
  savePlaylists();
  updateFavButton();
  render();
}
function createPlaylist(name, firstEp) {
  name = name.trim();
  if (!name) return;
  const pl = { id: `pl-${Date.now().toString(36)}`, name, items: firstEp ? [firstEp] : [] };
  playlists.push(pl);
  savePlaylists();
  toast(firstEp ? `Ajouté à « ${name} »` : `Playlist « ${name} » créée`);
  render();
  return pl;
}
function deletePlaylist(id) {
  playlists = playlists.filter((p) => p.id !== id || p.id === FAV);
  savePlaylists();
  location.hash = "#/playlists";
}
function playlistPicker(epId) {
  sheet("Ajouter à une playlist", [
    ...playlists.map((p) => ({ label: p.name, run: () => addToPlaylist(p.id, epId) })),
    { label: "+ Nouvelle playlist", run: () => askText("Nom de la playlist", "", (name) => createPlaylist(name, epId)) },
  ]);
}

/* ================= Lecteur ================= */
const audio = $("#audio");
const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.75];
let speed = LS.get("speed", 1);
let current = null; // { ep, show, queue: [ids] }
let pendingSeek = null;
let lastSave = 0;
// Position à retrouver à la reprise : certains téléphones repartent de 0 après une pause.
let expectPos = null; // { id, t }
const expect = (t) => { expectPos = current ? { id: current.ep.id, t } : null; };

// queue : liste d'ids qui sert pour « suivant / précédent » (le podcast ou la playlist).
function load(id, { autoplay = true, fromStart = false, queue = null, at = null, remote = false } = {}) {
  const hit = index.get(id);
  if (!hit) return;
  if (!remote && room.role === "guest") return suggest(id);
  const q = queue || (current?.ep.id === id ? current.queue : hit.show.episodes.map((e) => e.id));
  if (current?.ep.id === id) {
    current.queue = q;
    if (fromStart) { audio.currentTime = 0; expect(0); }
    if (at != null) { audio.currentTime = at; expect(at); }
    if (autoplay) audio.play().catch(onPlayBlocked);
    return;
  }
  persistPosition(true);
  expectPos = null;
  current = { ...hit, queue: q };
  LS.set("last", id);
  const p = prog(id);
  pendingSeek = at != null ? at : fromStart || p.done ? 0 : p.pos;
  if (fromStart || p.done) setProg(id, { pos: 0, done: false });
  audio.src = hit.ep.url; // synchrone : play() doit partir dans le même geste (iOS)
  audio.playbackRate = speed;
  audio.defaultPlaybackRate = speed;
  updateNowPlaying();
  if (autoplay) audio.play().catch(onPlayBlocked);
  render();
  room.onLocalChange();
}
function onPlayBlocked(e) {
  if (e?.name === "AbortError") return;
  if (room.role === "guest") room.showTapToListen();
  else toast("Lecture impossible");
}

function persistPosition(force = false) {
  if (!current || !isFinite(audio.duration) || (audio.currentTime === 0 && !force)) return;
  const now = Date.now();
  if (!force && now - lastSave < 4000) return;
  lastSave = now;
  const dur = audio.duration;
  const pos = audio.currentTime;
  const done = dur - pos < 15;
  setProg(current.ep.id, { pos: done ? 0 : pos, dur, done });
}

function neighbour(delta) {
  if (!current) return null;
  const q = current.queue;
  const i = q.indexOf(current.ep.id);
  const id = i < 0 ? null : q[i + delta];
  return id && index.has(id) ? index.get(id).ep : null;
}

const guestBlocked = () => {
  if (room.role !== "guest") return false;
  toast("C'est l'hôte qui contrôle la lecture");
  return true;
};
function togglePlay() {
  if (!current) return;
  if (room.role === "guest") {
    // L'invité peut seulement (re)lancer le son chez lui pour se caler sur l'hôte, ou couper.
    if (audio.paused && room.hostPlaying) { audio.play().then(() => room.resync()).catch(() => {}); }
    else if (!audio.paused) { audio.pause(); room.mutedByUser = true; }
    else guestBlocked();
    return;
  }
  if (audio.paused) audio.play().catch(onPlayBlocked); else audio.pause();
}
function skip(sec) {
  if (!current || guestBlocked()) return;
  const t = Math.max(0, Math.min((audio.duration || Infinity) - 0.5, audio.currentTime + sec));
  audio.currentTime = t;
  expect(t);
}
function cycleSpeed() {
  if (guestBlocked()) return;
  speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
  LS.set("speed", speed);
  audio.playbackRate = speed;
  audio.defaultPlaybackRate = speed;
  updateControls();
}

/* Minuteur de sommeil */
let sleep = null; // { end: timestamp } | { endOfEpisode: true }
let sleepTick = null;
function setSleep(min) {
  clearInterval(sleepTick);
  if (min === null) sleep = null;
  else if (min === "ep") sleep = { endOfEpisode: true };
  else {
    sleep = { end: Date.now() + min * 60000 };
    sleepTick = setInterval(() => {
      if (Date.now() >= sleep.end) { audio.pause(); setSleep(null); toast("Minuteur terminé"); }
      updateControls();
    }, 1000);
  }
  updateControls();
}
function sleepMenu() {
  sheet("Minuteur de sommeil", [
    ...[5, 15, 30, 45, 60].map((m) => ({ label: `${m} minutes`, run: () => setSleep(m) })),
    { label: "Fin de l'épisode", run: () => setSleep("ep") },
    ...(sleep ? [{ label: "Désactiver le minuteur", danger: true, run: () => setSleep(null) }] : []),
  ]);
}

/* Media Session : écran verrouillé, écouteurs, voiture */
function updateNowPlaying() {
  if (!current) return;
  const art = epArt(current.ep, current.show);
  $("#mini-title").textContent = $("#p-title").textContent = current.ep.title;
  $("#mini-show").textContent = $("#p-show").textContent = current.ep.artist || current.show.title;
  $("#mini-art").src = $("#p-art").src = art;
  $("#player-bg").style.backgroundImage = `url("${art}")`;
  $("#mini").classList.remove("hidden");
  document.title = `${current.ep.title} · Mes Podcasts`;
  updateFavButton();
  if ("mediaSession" in navigator) {
    const src = art.startsWith("data:") ? art : new URL(art, location.href).href;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.ep.title,
      artist: current.ep.artist || current.show.title,
      album: current.show.title,
      artwork: [{ src, sizes: "512x512" }],
    });
  }
}
function setupMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  const on = (a, f) => { try { ms.setActionHandler(a, f); } catch { /* action non supportée */ } };
  on("play", () => { if (audio.paused) togglePlay(); });
  on("pause", () => { if (!audio.paused) togglePlay(); });
  on("seekbackward", (d) => skip(-(d.seekOffset || 15)));
  on("seekforward", (d) => skip(d.seekOffset || 30));
  on("seekto", (d) => { if (guestBlocked()) return; audio.currentTime = d.seekTime; updatePosition(); });
  on("stop", () => audio.pause());
  // Pas de « piste précédente / suivante » : iOS remplacerait les boutons -15 s / +30 s.
}
let lastPosState = 0;
function updatePosition(force = true) {
  if (!("mediaSession" in navigator) || !navigator.mediaSession.setPositionState) return;
  if (!isFinite(audio.duration) || audio.duration <= 0) return;
  const now = Date.now();
  if (!force && now - lastPosState < 5000) return;
  lastPosState = now;
  try {
    navigator.mediaSession.setPositionState({
      duration: audio.duration,
      playbackRate: audio.playbackRate || 1,
      position: Math.min(audio.currentTime, audio.duration),
    });
  } catch { /* ignore */ }
}

/* Interface du lecteur */
let seeking = false;
function updateTime() {
  const d = audio.duration, t = audio.currentTime;
  const ratio = isFinite(d) && d > 0 ? t / d : 0;
  $("#mini-bar").style.width = `${ratio * 100}%`;
  if (!seeking) {
    const seek = $("#p-seek");
    seek.value = Math.round(ratio * 1000);
    seek.style.setProperty("--p", `${ratio * 100}%`);
    $("#p-cur").textContent = fmt(t);
    $("#p-rem").textContent = `-${fmt((isFinite(d) ? d : 0) - t)}`;
  }
}
function updateFavButton() {
  const b = $("#p-fav");
  if (!b || !current) return;
  const on = isFav(current.ep.id);
  b.innerHTML = ICONS[on ? "heart" : "heart-o"];
  b.classList.toggle("on", on);
  b.setAttribute("aria-label", on ? "Retirer des favoris" : "Ajouter aux favoris");
}
function updateControls() {
  const playing = !audio.paused;
  for (const id of ["#mini-play", "#p-play"]) {
    $(id).innerHTML = ICONS[playing ? "pause" : "play"];
    $(id).setAttribute("aria-label", playing ? "Pause" : "Lecture");
  }
  $("#player").classList.toggle("playing", playing);
  $("#player").classList.toggle("guest", room.role === "guest");
  $("#p-speed").textContent = `${speed}×`;
  $("#p-speed").classList.toggle("on", speed !== 1);
  const prev = neighbour(-1), next = neighbour(1);
  $("#p-prev").style.opacity = prev ? "" : ".3";
  $("#p-next").style.opacity = next ? "" : ".3";
  const sl = $("#p-sleep-label");
  if (!sleep) sl.textContent = "Minuteur";
  else if (sleep.endOfEpisode) sl.textContent = "Fin d'épisode";
  else sl.textContent = fmt((sleep.end - Date.now()) / 1000);
  $("#p-sleep").classList.toggle("on", !!sleep);
  const badge = $("#room-badge");
  badge.classList.toggle("hidden", !room.role);
  badge.textContent = room.role ? `Salon ${room.code}` : "";
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
}

audio.addEventListener("loadedmetadata", () => {
  if (pendingSeek != null) {
    if (pendingSeek > 0 && pendingSeek < audio.duration - 2) audio.currentTime = pendingSeek;
    pendingSeek = null;
  }
  if (current) setProg(current.ep.id, { dur: audio.duration });
  updateTime();
  updatePosition();
  room.onLocalChange();
});
audio.addEventListener("timeupdate", () => { updateTime(); persistPosition(); updatePosition(false); });
audio.addEventListener("play", () => { updateControls(); updatePosition(); room.onLocalChange(); });
audio.addEventListener("playing", () => {
  // Si le navigateur est reparti du début au lieu de reprendre, on remet la bonne position.
  if (expectPos && current && expectPos.id === current.ep.id && audio.currentTime < expectPos.t - 2) {
    audio.currentTime = expectPos.t;
  }
  expectPos = null;
  if (room.role === "guest") setTimeout(() => room.checkDrift(), 1200);
});
audio.addEventListener("pause", () => { if (current && audio.currentTime > 0) expect(audio.currentTime); updateControls(); persistPosition(true); refreshLists(); room.onLocalChange(); });
audio.addEventListener("ratechange", () => { updatePosition(); room.onLocalChange(); });
audio.addEventListener("seeked", () => { updatePosition(); persistPosition(true); room.onLocalChange(); });
audio.addEventListener("ended", () => {
  if (!current) return;
  setProg(current.ep.id, { pos: 0, done: true });
  if (room.role === "guest") return; // l'hôte décide de la suite
  if (sleep?.endOfEpisode) { setSleep(null); render(); return; }
  const nxt = neighbour(1);
  if (nxt) load(nxt.id, { queue: current.queue });
  else { updateControls(); render(); }
});
audio.addEventListener("error", () => { if (audio.src) toast("Impossible de lire ce fichier"); });
document.addEventListener("visibilitychange", () => { if (document.hidden) persistPosition(true); });
window.addEventListener("pagehide", () => persistPosition(true));

/* Commandes */
$("#mini").addEventListener("click", (e) => { if (!e.target.closest("button")) openPlayer(); });
$("#mini-play").addEventListener("click", togglePlay);
$("#mini-fwd").addEventListener("click", () => skip(30));
$("#p-play").addEventListener("click", togglePlay);
$("#p-back").addEventListener("click", () => skip(-15));
$("#p-fwd").addEventListener("click", () => skip(30));
$("#p-prev").addEventListener("click", () => { const n = neighbour(-1); if (n) load(n.id, { queue: current.queue }); });
$("#p-next").addEventListener("click", () => { const n = neighbour(1); if (n) load(n.id, { queue: current.queue }); });
$("#p-speed").addEventListener("click", cycleSpeed);
$("#p-sleep").addEventListener("click", sleepMenu);
$("#p-fav").addEventListener("click", () => current && toggleFav(current.ep.id));
$("#p-more").addEventListener("click", () => current && episodeMenu(current.ep.id));
$("#player-close").addEventListener("click", closePlayer);
$("#room-badge").addEventListener("click", (e) => { e.stopPropagation(); closePlayer(); location.hash = "#/room"; });
const seekEl = $("#p-seek");
seekEl.addEventListener("input", () => {
  if (room.role === "guest") return;
  seeking = true;
  const d = audio.duration || 0;
  const t = (seekEl.value / 1000) * d;
  seekEl.style.setProperty("--p", `${seekEl.value / 10}%`);
  $("#p-cur").textContent = fmt(t);
  $("#p-rem").textContent = `-${fmt(d - t)}`;
});
seekEl.addEventListener("change", () => {
  if (guestBlocked()) { updateTime(); return; }
  if (isFinite(audio.duration)) { const t = (seekEl.value / 1000) * audio.duration; audio.currentTime = t; expect(t); }
  seeking = false;
});

function openPlayer() {
  $("#player").classList.add("open");
  $("#player").setAttribute("aria-hidden", "false");
  if (location.hash !== "#player") history.pushState({ player: true }, "", "#player");
}
function closePlayer() {
  if (location.hash === "#player") history.back();
  else hidePlayer();
}
function hidePlayer() {
  $("#player").classList.remove("open");
  $("#player").setAttribute("aria-hidden", "true");
}
// Glisser vers le bas pour fermer le lecteur
(() => {
  const el = $("#player");
  let y0 = null, dy = 0;
  el.addEventListener("touchstart", (e) => {
    if (e.target.closest("input,button:not(.grabber)")) return;
    y0 = e.touches[0].clientY; dy = 0; el.style.transition = "none";
  }, { passive: true });
  el.addEventListener("touchmove", (e) => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    el.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  el.addEventListener("touchend", () => {
    if (y0 == null) return;
    el.style.transition = ""; el.style.transform = "";
    if (dy > 120) closePlayer();
    y0 = null;
  });
})();

document.addEventListener("keydown", (e) => {
  if (e.target.matches("input:not([type=range]), textarea")) return;
  if (e.code === "Space") { e.preventDefault(); togglePlay(); }
  else if (e.code === "ArrowLeft") skip(-15);
  else if (e.code === "ArrowRight") skip(30);
  else if (e.code === "Escape") closePlayer();
});

/* ================= Feuilles d'actions ================= */
function sheet(title, actions) {
  const wrap = document.createElement("div");
  wrap.className = "sheet-backdrop";
  wrap.innerHTML = `<div class="sheet"><div class="group">${title ? `<div class="head">${esc(title)}</div>` : ""}${actions
    .map((a, i) => `<button data-i="${i}" class="${a.danger ? "danger" : ""}${a.bold ? " bold" : ""}">${esc(a.label)}</button>`)
    .join("")}</div><div class="group"><button class="cancel">${actions.cancel || "Annuler"}</button></div></div>`;
  wrap.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b && e.target !== wrap) return;
    wrap.remove();
    if (b?.dataset.i) actions[+b.dataset.i].run();
  });
  document.body.appendChild(wrap);
  return wrap;
}
// Petite fenêtre de saisie (évite les boîtes de dialogue du navigateur)
function askText(title, value, done) {
  const wrap = document.createElement("div");
  wrap.className = "sheet-backdrop center";
  wrap.innerHTML = `<form class="dialog"><div class="d-title">${esc(title)}</div>
    <input type="text" maxlength="40" value="${esc(value)}" autocomplete="off">
    <div class="d-btns"><button type="button" data-x>Annuler</button><button type="submit" class="bold">OK</button></div></form>`;
  const input = $("input", wrap);
  wrap.addEventListener("click", (e) => { if (e.target === wrap || e.target.closest("[data-x]")) wrap.remove(); });
  $("form", wrap).addEventListener("submit", (e) => { e.preventDefault(); wrap.remove(); if (input.value.trim()) done(input.value.trim()); });
  document.body.appendChild(wrap);
  setTimeout(() => input.focus(), 50);
}

function episodeMenu(id, plId = null) {
  const hit = index.get(id);
  if (!hit) return;
  const p = prog(id);
  const guest = room.role === "guest";
  const acts = [];
  if (guest) acts.push({ label: "Proposer à l'hôte", bold: true, run: () => suggest(id) });
  else acts.push({ label: "Écouter depuis le début", run: () => load(id, { fromStart: true }) });
  acts.push(isFav(id)
    ? { label: "Retirer des favoris", run: () => toggleFav(id) }
    : { label: "Ajouter aux favoris", run: () => toggleFav(id) });
  acts.push({ label: "Ajouter à une playlist…", run: () => playlistPicker(id) });
  if (hit.ep.license || hit.ep.source) acts.push({ label: "Crédits et licence", run: () => creditsSheet(hit.ep) });
  if (plId && plId !== FAV) acts.push({ label: "Retirer de cette playlist", danger: true, run: () => removeFromPlaylist(plId, id) });
  acts.push(p.done
    ? { label: "Marquer comme non écouté", run: () => { setProg(id, { done: false, pos: 0 }); render(); } }
    : { label: "Marquer comme écouté", run: () => { setProg(id, { done: true, pos: 0 }); render(); } });
  sheet(hit.ep.title, acts);
}

function creditsSheet(ep) {
  const acts = [];
  if (ep.source) acts.push({ label: "Voir la source (Internet Archive)", run: () => window.open(ep.source, "_blank", "noopener") });
  if (ep.licenseUrl) acts.push({ label: `Licence : ${ep.license || "voir"}`, run: () => window.open(ep.licenseUrl, "_blank", "noopener") });
  acts.cancel = "Fermer";
  sheet(`« ${ep.title} »${ep.artist ? ` par ${ep.artist}` : ""}${ep.license ? ` · ${ep.license}` : ""}`, acts);
}

/* ================= Salons d'écoute =================
   Connexion directe entre appareils (WebRTC via PeerJS) : pas de serveur à nous.
   L'hôte est la référence : il diffuse l'épisode, la position et l'état lecture/pause.
   Les invités se calent dessus et peuvent proposer un épisode, que l'hôte accepte ou non. */
const ROOM_PREFIX = "mespodcasts-salon-";
const PEER_OPTS = { debug: 0, ...(window.PEER_OPTS || {}) }; // surcharge possible pour les tests
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join("");

const room = {
  role: null, code: null, peer: null,
  conns: new Map(), // hôte : peerId -> { conn, name }
  conn: null,       // invité : connexion vers l'hôte
  members: [],
  suggestions: [],  // hôte : propositions en attente
  pendingMine: null, // invité : proposition envoyée
  hostPlaying: false,
  mutedByUser: false,
  connecting: false,
  heartbeat: null,
  lastState: null,

  myName() { return LS.get("name", "") || ""; },

  async ensurePeerLib() {
    if (window.Peer) return;
    await new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "vendor/peerjs.min.js";
      s.onload = res; s.onerror = () => rej(new Error("PeerJS"));
      document.head.appendChild(s);
    });
  },

  async create() {
    if (!this.myName()) return askName(() => this.create());
    this.connecting = true; render();
    try { await this.ensurePeerLib(); } catch { this.connecting = false; render(); return toast("Connexion impossible"); }
    const tryCode = (attempt) => {
      const code = newCode();
      const peer = new Peer(ROOM_PREFIX + code, PEER_OPTS);
      peer.on("open", () => {
        Object.assign(this, { role: "host", code, peer, connecting: false });
        this.members = [{ id: "host", name: this.myName(), host: true }];
        this.heartbeat = setInterval(() => this.broadcastState(), 4000);
        render(); updateControls();
        toast(`Salon ${code} créé`);
      });
      peer.on("connection", (conn) => this.onGuestConnection(conn));
      peer.on("disconnected", () => { if (this.role === "host") peer.reconnect(); });
      peer.on("error", (err) => {
        if (err.type === "unavailable-id" && attempt < 3) { peer.destroy(); tryCode(attempt + 1); return; }
        if (this.role !== "host") { this.reset(); toast("Impossible de créer le salon"); }
      });
    };
    tryCode(0);
  },

  onGuestConnection(conn) {
    conn.on("open", () => {
      this.conns.set(conn.peer, { conn, name: "Invité" });
    });
    conn.on("data", (msg) => this.onHostMessage(conn, msg));
    conn.on("close", () => {
      const m = this.conns.get(conn.peer);
      this.conns.delete(conn.peer);
      this.suggestions = this.suggestions.filter((s) => s.from !== conn.peer);
      if (m) toast(`${m.name} a quitté le salon`);
      this.broadcastMembers();
    });
  },

  // Messages reçus par l'hôte
  onHostMessage(conn, msg) {
    const m = this.conns.get(conn.peer);
    if (!m || !msg || typeof msg !== "object") return;
    if (msg.t === "hello") {
      m.name = String(msg.name || "Invité").slice(0, 30);
      toast(`${m.name} a rejoint le salon`);
      this.broadcastMembers();
      conn.send(this.state());
    } else if (msg.t === "suggest" && index.has(msg.id)) {
      if (this.suggestions.some((s) => s.from === conn.peer && s.id === msg.id)) return;
      const s = { from: conn.peer, name: m.name, id: msg.id };
      this.suggestions.push(s);
      render();
      this.promptSuggestion(s);
    }
  },

  promptSuggestion(s) {
    const ep = index.get(s.id)?.ep;
    if (!ep) return;
    sheet(`${s.name} propose « ${ep.title} »`, [
      { label: "Lancer maintenant", bold: true, run: () => this.answer(s, true) },
      { label: "Refuser", danger: true, run: () => this.answer(s, false) },
    ]);
  },

  answer(s, ok) {
    this.suggestions = this.suggestions.filter((x) => x !== s);
    this.conns.get(s.from)?.conn.send({ t: "answer", id: s.id, ok });
    if (ok) load(s.id, { fromStart: false });
    render();
  },

  state() {
    return {
      t: "state",
      id: current?.ep.id || null,
      pos: audio.currentTime || 0,
      playing: !!current && !audio.paused,
      rate: audio.playbackRate || 1,
      sentAt: Date.now(),
    };
  },
  broadcast(msg) { for (const { conn } of this.conns.values()) if (conn.open) conn.send(msg); },
  broadcastState() { if (this.role === "host") this.broadcast(this.state()); },
  broadcastMembers() {
    this.members = [{ id: "host", name: this.myName(), host: true }, ...[...this.conns.entries()].map(([id, c]) => ({ id, name: c.name }))];
    this.broadcast({ t: "members", list: this.members });
    render();
  },
  onLocalChange() { if (this.role === "host") this.broadcastState(); },

  async join(code) {
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 4) return toast("Code invalide");
    if (!this.myName()) return askName(() => this.join(code));
    this.connecting = true; render();
    try { await this.ensurePeerLib(); } catch { this.connecting = false; render(); return toast("Connexion impossible"); }
    // On « débloque » le son pendant le geste de l'utilisateur, pour pouvoir lancer la lecture ensuite.
    unlockAudio();
    const peer = new Peer(PEER_OPTS);
    const fail = (txt) => { if (this.role !== "guest") { peer.destroy(); this.reset(); toast(txt); } };
    const timer = setTimeout(() => fail("Salon introuvable"), 12000);
    peer.on("open", () => {
      const conn = peer.connect(ROOM_PREFIX + code, { reliable: true });
      conn.on("open", () => {
        clearTimeout(timer);
        Object.assign(this, { role: "guest", code, peer, conn, connecting: false, mutedByUser: false });
        conn.send({ t: "hello", name: this.myName() });
        render(); updateControls();
        toast(`Tu as rejoint le salon ${code}`);
      });
      conn.on("data", (msg) => this.onGuestMessage(msg));
      conn.on("close", () => { if (this.role === "guest") { this.leave(true); toast("Le salon a été fermé"); } });
    });
    peer.on("error", (err) => {
      clearTimeout(timer);
      if (err.type === "peer-unavailable") fail("Salon introuvable");
      else fail("Connexion impossible");
    });
  },

  // Messages reçus par l'invité
  onGuestMessage(msg) {
    if (!msg || typeof msg !== "object") return;
    if (msg.t === "members") { this.members = msg.list || []; render(); }
    else if (msg.t === "answer") {
      const ep = index.get(msg.id)?.ep;
      if (this.pendingMine === msg.id) this.pendingMine = null;
      toast(msg.ok ? `L'hôte a lancé « ${ep?.title || "ta proposition"} »` : "L'hôte a refusé ta proposition");
      render();
    } else if (msg.t === "state") this.applyState(msg);
  },

  applyState(s) {
    this.lastState = s;
    this.hostPlaying = s.playing;
    if (!s.id || !index.has(s.id)) { if (!audio.paused) audio.pause(); return; }
    const lag = Math.min(Math.max((Date.now() - s.sentAt) / 1000, 0), 3);
    const target = s.pos + (s.playing ? lag * s.rate : 0);
    if (audio.playbackRate !== s.rate) { audio.playbackRate = s.rate; audio.defaultPlaybackRate = s.rate; }
    if (current?.ep.id !== s.id) {
      this.mutedByUser = false;
      load(s.id, { autoplay: s.playing, at: target, remote: true });
      return;
    }
    if (audio.readyState >= 1 && Math.abs(audio.currentTime - target) > 1.5) audio.currentTime = target;
    if (s.playing && audio.paused && !this.mutedByUser) { expect(target); audio.play().catch(onPlayBlocked); }
    if (!s.playing && !audio.paused) audio.pause();
    if (s.playing) this.mutedByUser = this.mutedByUser && audio.paused;
  },
  // Recalage juste après le démarrage du son chez l'invité.
  checkDrift() {
    const s = this.lastState;
    if (this.role !== "guest" || !s?.playing || s.id !== current?.ep.id || audio.paused) return;
    const target = s.pos + Math.min(Math.max((Date.now() - s.sentAt) / 1000, 0), 6) * s.rate;
    if (Math.abs(audio.currentTime - target) > 1.5) audio.currentTime = target;
  },
  resync() { this.mutedByUser = false; if (this.lastState) this.applyState({ ...this.lastState, sentAt: this.lastState.sentAt }); },

  showTapToListen() {
    if ($(".tap-listen")) return;
    const b = document.createElement("button");
    b.className = "tap-listen";
    b.innerHTML = `${icon("play")}Toucher pour écouter avec le salon`;
    b.onclick = () => { b.remove(); audio.play().then(() => this.resync()).catch(() => {}); };
    document.body.appendChild(b);
  },

  leave(silent = false) {
    if (this.role === "host") this.broadcast({ t: "closed" });
    clearInterval(this.heartbeat);
    try { this.conn?.close(); } catch { /* ignore */ }
    try { this.peer?.destroy(); } catch { /* ignore */ }
    const wasGuest = this.role === "guest";
    this.reset();
    if (wasGuest && !audio.paused) audio.pause();
    $(".tap-listen")?.remove();
    if (!silent) toast("Tu as quitté le salon");
    render(); updateControls();
  },
  reset() {
    Object.assign(this, { role: null, code: null, peer: null, conn: null, members: [], suggestions: [], pendingMine: null, connecting: false, lastState: null, hostPlaying: false });
    this.conns = new Map();
    clearInterval(this.heartbeat);
  },
};

function suggest(id) {
  if (room.role !== "guest" || !room.conn?.open) return;
  room.conn.send({ t: "suggest", id });
  room.pendingMine = id;
  toast("Proposition envoyée à l'hôte");
  render();
}
function askName(then) {
  askText("Ton prénom (visible dans le salon)", room.myName(), (name) => { LS.set("name", name.slice(0, 30)); render(); then?.(); });
}
let audioUnlocked = false;
function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true;
  // Son muet très court : autorise ensuite la lecture déclenchée par l'hôte (Safari, Chrome mobile).
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(ctx.destination); src.start(0);
  } catch { /* ignore */ }
  if (current && audio.paused) audio.play().then(() => audio.pause()).catch(() => {});
}

/* ================= Partage & installation ================= */
const appUrl = () => location.href.split("#")[0];
async function shareLink(url, text) {
  try {
    if (navigator.share) await navigator.share({ title: "Mes Podcasts", text, url });
    else { await navigator.clipboard.writeText(url); toast("Lien copié"); }
  } catch { /* partage annulé */ }
}
let installPrompt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; render(); });
window.addEventListener("appinstalled", () => { installPrompt = null; render(); });
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function installTip() {
  if (isStandalone()) return "";
  if (installPrompt) return `<div class="row-btns"><button class="btn primary" data-act="install">${icon("download")}Installer l'appli</button></div>`;
  if (isIOS()) return `<div class="install-tip">Pour l'avoir comme une appli : touche <b>Partager</b> puis <b>Sur l'écran d'accueil</b>.</div>`;
  return "";
}

/* ================= Vues ================= */
let tab = "listen";
const TABS = ["listen", "library", "playlists", "room"];

function route() {
  const h = location.hash.replace(/^#\/?/, "");
  if (h === "player") { openPlayer(); return; }
  hidePlayer();
  render();
}
window.addEventListener("hashchange", route);
window.addEventListener("popstate", () => { if (location.hash !== "#player") hidePlayer(); });

function currentRoute() {
  const h = location.hash.replace(/^#\/?/, "");
  if (h.startsWith("show/")) return { name: "show", id: decodeURIComponent(h.slice(5)), tab: "library" };
  if (h.startsWith("playlist/")) return { name: "playlist", id: decodeURIComponent(h.slice(9)), tab: "playlists" };
  if (h.startsWith("tag/")) return { name: "tag", id: decodeURIComponent(h.slice(4)), tab: "library" };
  if (h.startsWith("room/")) return { name: "room", code: h.slice(5), tab: "room" };
  if (TABS.includes(h)) return { name: h, tab: h };
  return { name: tab, tab };
}

function remainingText(ep) {
  const p = prog(ep.id);
  if (p.done) return `<span class="done">${icon("check", "ic")}</span> Écouté`;
  if (p.pos > 0 && p.dur) return `<span class="pbar"><div style="width:${(p.pos / p.dur) * 100}%"></div></span>${fmtLong(p.dur - p.pos)} restantes`;
  if (p.dur) return fmtLong(p.dur);
  return ep.size ? fmtSize(ep.size) : "";
}

// ctx : { queue, plId } pour savoir d'où l'épisode est lancé
function episodeRow(ep, show, i, { thumb = false, ctx = "" } = {}) {
  const isCur = current?.ep.id === ep.id;
  const p = prog(ep.id);
  const lead = thumb || ep.cover
    ? `<img class="thumb" src="${esc(epArt(ep, show))}" alt="" loading="lazy">`
    : `<span class="num ${isCur ? "playing" : ""}">${isCur && !audio.paused ? "♫" : !p.done && !p.pos ? '<span class="dot"></span>' : i + 1}</span>`;
  const fav = isFav(ep.id) ? `<span class="fav-mark">${ICONS.heart}</span>` : "";
  const pending = room.pendingMine === ep.id ? " · proposé" : "";
  const tags = ep.tags?.length ? `<div class="tags">${ep.tags.map((t) => `<a class="chip small" href="#/tag/${encodeURIComponent(t)}">${esc(t)}</a>`).join("")}</div>` : "";
  return `<li><div class="ep ${isCur ? "current" : ""}">
    ${lead}
    <button class="body" data-play="${esc(ep.id)}" ${ctx}>
      <div class="t">${esc(ep.title)}</div>
      <div class="m">${fav}${ep.artist ? esc(ep.artist) + " · " : thumb ? esc(show.title) + " · " : ""}${remainingText(ep)}${pending}</div>
    </button>
    <button class="more" data-menu="${esc(ep.id)}" ${ctx} aria-label="Options">${ICONS.more}</button>
  </div>${tags}</li>`;
}

function showCard(s) {
  const unplayed = s.episodes.filter((e) => !prog(e.id).done).length;
  return `<a class="card" href="#/show/${encodeURIComponent(s.id)}">
    <img class="art" src="${esc(artOf(s))}" alt="" loading="lazy">
    <div class="t">${esc(s.title)}</div>
    <div class="s">${s.episodes.length} épisode${s.episodes.length > 1 ? "s" : ""}${unplayed && unplayed !== s.episodes.length ? ` · ${unplayed} à écouter` : ""}</div>
  </a>`;
}

function emptyLibrary() {
  return `<div class="empty">
    <div class="big-ic">${ICONS.mic}</div>
    <h3>Aucun podcast pour l'instant</h3>
    <p>Les épisodes ajoutés au dossier <b>audio/</b> du site apparaîtront ici.</p>
  </div>`;
}

function roomBanner() {
  if (!room.role) return "";
  const n = room.members.length;
  const extra = room.role === "host" && room.suggestions.length ? ` · ${room.suggestions.length} proposition${room.suggestions.length > 1 ? "s" : ""}` : "";
  return `<a class="room-banner" href="#/room">${icon("people")}<span>Salon <b>${esc(room.code)}</b> · ${n} personne${n > 1 ? "s" : ""}${extra}</span>${room.role === "guest" ? "<em>Touche un épisode pour le proposer</em>" : ""}</a>`;
}

function viewListen() {
  const inProgress = [...index.values()]
    .filter(({ ep }) => { const p = prog(ep.id); return p.pos > 0 && !p.done; })
    .sort((a, b) => prog(b.ep.id).at - prog(a.ep.id).at)
    .slice(0, 12);
  const upNext = [];
  for (const s of shows) {
    const ep = s.episodes.find((e) => !prog(e.id).done && !(prog(e.id).pos > 0));
    if (ep) upNext.push({ ep, show: s });
  }
  let html = `<h1 class="large-title">Écouter</h1>${roomBanner()}${installTip()}`;
  if (!shows.length) return html + emptyLibrary();
  if (inProgress.length) {
    html += `<h2 class="section-title">Reprendre</h2><div class="shelf">${inProgress
      .map(({ ep, show }) => {
        const p = prog(ep.id);
        return `<button class="card" data-play="${esc(ep.id)}">
          <img class="art" src="${esc(epArt(ep, show))}" alt="" loading="lazy">
          <div class="bar"><div style="width:${p.dur ? (p.pos / p.dur) * 100 : 0}%"></div></div>
          <div class="t">${esc(ep.title)}</div>
          <div class="s">${p.dur ? fmtLong(p.dur - p.pos) + " restantes" : esc(show.title)}</div>
        </button>`;
      })
      .join("")}</div>`;
  }
  if (upNext.length) {
    html += `<h2 class="section-title">À écouter ensuite</h2><ul class="list">${upNext.map(({ ep, show }, i) => episodeRow(ep, show, i, { thumb: true })).join("")}</ul>`;
  }
  html += `<h2 class="section-title">Tes podcasts <a class="link" href="#/library">Tout voir</a></h2><div class="shelf">${shows.map(showCard).join("")}</div>`;
  return html;
}

function allTags() {
  const counts = new Map();
  for (const { ep } of index.values()) for (const t of ep.tags || []) counts.set(t, (counts.get(t) || 0) + 1);
  return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0], "fr"));
}
function viewLibrary() {
  let html = `<h1 class="large-title">Bibliothèque</h1>${roomBanner()}`;
  if (!shows.length) return html + emptyLibrary();
  const tags = allTags();
  if (tags.length) html += `<div class="chips">${tags.map(([t, n]) => `<a class="chip" href="#/tag/${encodeURIComponent(t)}">${esc(t)} <span>${n}</span></a>`).join("")}</div>`;
  return html + `<div class="grid">${shows.map(showCard).join("")}</div>`;
}
function viewTag(tag) {
  const eps = [...index.values()].filter(({ ep }) => ep.tags?.includes(tag));
  const ids = eps.map(({ ep }) => ep.id);
  const ctx = `data-tag="${esc(tag)}"`;
  return `<a class="back" href="#/library">${icon("chevron")}Bibliothèque</a>
    <h1 class="large-title"># ${esc(tag)}</h1>${roomBanner()}
    <div class="row-btns">${ids.length && room.role !== "guest" ? `<button class="btn primary" data-play="${esc(ids[0])}" ${ctx}>${icon("play")}Tout écouter</button>` : ""}</div>
    ${eps.length ? `<ul class="list">${eps.map(({ ep, show }, i) => episodeRow(ep, show, i, { thumb: true, ctx })).join("")}</ul>` : `<div class="empty"><p>Aucun épisode avec ce tag.</p></div>`}`;
}

function viewShow(id) {
  const s = findShow(id);
  if (!s) return `<a class="back" href="#/library">${icon("chevron")}Bibliothèque</a><div class="empty"><h3>Podcast introuvable</h3></div>`;
  const firstUnplayed = s.episodes.find((e) => !prog(e.id).done) || s.episodes[0];
  const resume = firstUnplayed && prog(firstUnplayed.id).pos > 0;
  const total = s.episodes.reduce((t, e) => t + (prog(e.id).dur || 0), 0);
  const guest = room.role === "guest";
  return `<a class="back" href="#/library">${icon("chevron")}Bibliothèque</a>
    <div class="show-head">
      <img class="art" src="${esc(artOf(s))}" alt="">
      <div>
        <h1>${esc(s.title)}</h1>
        <p>${s.episodes.length} ${s.episodes[0]?.license ? "morceau" : "épisode"}${s.episodes.length > 1 ? (s.episodes[0]?.license ? "x" : "s") : ""}${total ? ` · ${fmtLong(total)}` : ""}</p>
        ${s.episodes[0]?.license ? `<p class="credit">${esc(s.episodes[0].artist || "")} · <a href="${esc(s.episodes[0].licenseUrl || "#")}" target="_blank" rel="noopener">${esc(s.episodes[0].license)}</a> · <a href="${esc(s.episodes[0].source || "#")}" target="_blank" rel="noopener">source</a></p>` : ""}
      </div>
    </div>
    ${roomBanner()}
    <div class="row-btns">
      ${firstUnplayed && !guest ? `<button class="btn primary" data-play="${esc(firstUnplayed.id)}">${icon("play")}${resume ? "Reprendre" : "Écouter"}</button>` : ""}
    </div>
    <ul class="list">${s.episodes.map((e, i) => episodeRow(e, s, i)).join("")}</ul>`;
}

function viewPlaylists() {
  const cards = playlists.map((pl) => {
    const items = plItems(pl);
    const first = items[0] && index.get(items[0]);
    const art = pl.id === FAV
      ? `<div class="art pl-art fav">${ICONS.heart}</div>`
      : first ? `<img class="art" src="${esc(epArt(first.ep, first.show))}" alt="" loading="lazy">` : `<div class="art pl-art">${ICONS.playlist}</div>`;
    return `<a class="card" href="#/playlist/${encodeURIComponent(pl.id)}">${art}
      <div class="t">${esc(pl.name)}</div><div class="s">${items.length} épisode${items.length > 1 ? "s" : ""}</div></a>`;
  }).join("");
  return `<h1 class="large-title">Playlists</h1>${roomBanner()}
    <div class="row-btns"><button class="btn" data-act="new-playlist">${icon("plus")}Nouvelle playlist</button></div>
    <div class="grid">${cards}</div>
    <p class="storage-note">Tes playlists sont enregistrées sur cet appareil.</p>`;
}

function viewPlaylist(id) {
  const pl = findPlaylist(id);
  if (!pl) return `<a class="back" href="#/playlists">${icon("chevron")}Playlists</a><div class="empty"><h3>Playlist introuvable</h3></div>`;
  const items = plItems(pl);
  const ctx = `data-pl="${esc(pl.id)}"`;
  const guest = room.role === "guest";
  const art = pl.id === FAV ? `<div class="art pl-art fav">${ICONS.heart}</div>` : items[0] ? `<img class="art" src="${esc(epArt(index.get(items[0]).ep, index.get(items[0]).show))}" alt="">` : `<div class="art pl-art">${ICONS.playlist}</div>`;
  return `<a class="back" href="#/playlists">${icon("chevron")}Playlists</a>
    <div class="show-head">${art}
      <div><h1>${esc(pl.name)}</h1><p>${items.length} épisode${items.length > 1 ? "s" : ""}</p></div>
    </div>
    ${roomBanner()}
    <div class="row-btns">
      ${items.length && !guest ? `<button class="btn primary" data-play="${esc(items[0])}" ${ctx}>${icon("play")}Écouter</button>` : ""}
      ${pl.id !== FAV ? `<button class="btn" data-act="pl-options" data-id="${esc(pl.id)}">${icon("more")}Options</button>` : ""}
    </div>
    ${items.length
      ? `<ul class="list">${items.map((eid, i) => { const h = index.get(eid); return episodeRow(h.ep, h.show, i, { thumb: true, ctx }); }).join("")}</ul>`
      : `<div class="empty"><p>${pl.id === FAV ? "Touche le cœur dans le lecteur, ou « … » sur un épisode, pour l'ajouter à tes favoris." : "Ajoute des épisodes avec le bouton « … » à côté de chaque épisode."}</p></div>`}`;
}

function viewRoom(prefill = "") {
  const name = room.myName();
  let html = `<h1 class="large-title">Salon</h1>`;
  if (room.connecting) return html + `<div class="empty"><div class="spinner"></div><p>Connexion…</p></div>`;
  if (!room.role) {
    return html + `<p class="lead">Écoute le même podcast en même temps que tes amis. Crée un salon et donne le code, ou rejoins celui d'un ami.</p>
      <div class="panel">
        <div class="panel-title">Créer un salon</div>
        <p class="muted">Tu contrôles la lecture, les autres entendent la même chose et peuvent te proposer des épisodes.</p>
        <button class="btn primary wide" data-act="room-create">${icon("people")}Créer un salon</button>
      </div>
      <form class="panel" data-form="join">
        <div class="panel-title">Rejoindre un salon</div>
        <input class="code-input" name="code" placeholder="CODE" maxlength="6" autocapitalize="characters" autocomplete="off" value="${esc(prefill)}">
        <button class="btn wide" type="submit">Rejoindre</button>
      </form>
      <p class="storage-note">${name ? `Tu apparais sous le nom <b>${esc(name)}</b>. ` : ""}<a href="#" data-act="rename">${name ? "Changer" : "Choisir mon prénom"}</a></p>`;
  }
  const isHost = room.role === "host";
  const now = current ? `<div class="room-now"><img src="${esc(epArt(current.ep, current.show))}" alt=""><div><div class="t">${esc(current.ep.title)}</div><div class="s">${esc(current.show.title)} · ${audio.paused ? "En pause" : "En lecture"}</div></div></div>` : `<p class="muted">${isHost ? "Lance un épisode : tout le salon l'entendra." : "En attente que l'hôte lance un épisode…"}</p>`;
  html += `<div class="panel center">
      <div class="muted">${isHost ? "Code à donner à tes amis" : "Tu es dans le salon"}</div>
      <div class="room-code">${esc(room.code)}</div>
      ${isHost ? `<button class="btn" data-act="room-share">${icon("share")}Envoyer une invitation</button>` : ""}
    </div>
    <h2 class="section-title">En ce moment</h2>${now}`;
  if (isHost && room.suggestions.length) {
    html += `<h2 class="section-title">Propositions</h2><ul class="list">${room.suggestions.map((s, i) => {
      const ep = index.get(s.id)?.ep;
      return `<li><div class="ep"><div class="body"><div class="t">${esc(ep?.title)}</div><div class="m">Proposé par ${esc(s.name)}</div></div>
        <button class="pill-btn ok" data-sug="${i}" data-ok="1">Lancer</button><button class="pill-btn" data-sug="${i}" data-ok="0">Refuser</button></div></li>`;
    }).join("")}</ul>`;
  }
  if (!isHost) {
    html += `<p class="muted" style="margin-top:12px">${room.pendingMine ? `Ta proposition « ${esc(index.get(room.pendingMine)?.ep.title)} » attend la réponse de l'hôte.` : "Pour proposer un épisode, va dans la Bibliothèque et touche-le."}</p>`;
  }
  html += `<h2 class="section-title">Dans le salon</h2><ul class="list members">${room.members.map((m) => `<li><div class="ep"><span class="avatar">${esc((m.name || "?")[0].toUpperCase())}</span><div class="body"><div class="t">${esc(m.name)}${m.host ? ' <span class="tag">Hôte</span>' : ""}</div></div></div></li>`).join("")}</ul>
    <div class="row-btns"><button class="btn danger" data-act="room-leave">${isHost ? "Fermer le salon" : "Quitter le salon"}</button></div>`;
  return html;
}

function render() {
  const r = currentRoute();
  tab = r.tab;
  const view = $("#view");
  const html =
    r.name === "show" ? viewShow(r.id)
    : r.name === "tag" ? viewTag(r.id)
    : r.name === "playlist" ? viewPlaylist(r.id)
    : r.name === "library" ? viewLibrary()
    : r.name === "playlists" ? viewPlaylists()
    : r.name === "room" ? viewRoom(r.code || "")
    : viewListen();
  // Ne pas effacer un champ en cours de saisie
  const active = document.activeElement;
  if (active?.classList.contains("code-input") && view.contains(active)) return;
  view.innerHTML = html;
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === r.tab));
  const dot = $("#room-dot");
  dot.classList.toggle("hidden", !(room.role === "host" && room.suggestions.length));
  updateControls();
}
function refreshLists() {
  if (!$("#player").classList.contains("open")) render();
}

$("#view").addEventListener("click", (e) => {
  const play = e.target.closest("[data-play]");
  const menu = e.target.closest("[data-menu]");
  const act = e.target.closest("[data-act]");
  const sug = e.target.closest("[data-sug]");
  if (menu) return episodeMenu(menu.dataset.menu, menu.dataset.pl || null);
  if (sug) { const s = room.suggestions[+sug.dataset.sug]; if (s) room.answer(s, sug.dataset.ok === "1"); return; }
  if (play) {
    const id = play.dataset.play;
    if (room.role === "guest") return episodeMenu(id, play.dataset.pl || null);
    if (current?.ep.id === id && !audio.paused) return openPlayer();
    const pl = play.dataset.pl && findPlaylist(play.dataset.pl);
    const tagQ = play.dataset.tag && [...index.values()].filter(({ ep }) => ep.tags?.includes(play.dataset.tag)).map(({ ep }) => ep.id);
    load(id, pl ? { queue: plItems(pl) } : tagQ ? { queue: tagQ } : {});
    return;
  }
  if (!act) return;
  e.preventDefault();
  const a = act.dataset.act;
  if (a === "install" && installPrompt) { installPrompt.prompt(); installPrompt = null; }
  else if (a === "new-playlist") askText("Nom de la playlist", "", (n) => createPlaylist(n));
  else if (a === "pl-options") {
    const pl = findPlaylist(act.dataset.id);
    sheet(pl.name, [
      { label: "Renommer", run: () => askText("Nouveau nom", pl.name, (n) => { pl.name = n; savePlaylists(); render(); }) },
      { label: "Supprimer la playlist", danger: true, run: () => deletePlaylist(pl.id) },
    ]);
  }
  else if (a === "room-create") room.create();
  else if (a === "room-leave") room.leave();
  else if (a === "room-share") shareLink(`${appUrl()}#/room/${room.code}`, `Rejoins mon salon d'écoute, code ${room.code}`);
  else if (a === "rename") askName();
});
$("#view").addEventListener("submit", (e) => {
  const f = e.target.closest("[data-form=join]");
  if (!f) return;
  e.preventDefault();
  const code = f.code.value;
  f.code.blur();
  room.join(code);
});
$("#view").addEventListener("input", (e) => {
  if (e.target.classList.contains("code-input")) e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
});
document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    const target = `#/${t.dataset.tab}`;
    if (location.hash === target) window.scrollTo({ top: 0, behavior: "smooth" });
    else location.hash = target;
  })
);
window.addEventListener("beforeunload", () => { if (room.role) room.leave(true); });

/* ================= Démarrage ================= */
async function init() {
  paintIcons();
  $("#mini-fwd").innerHTML = ICONS.fwd;
  $("#p-back").innerHTML = ICONS.back;
  $("#p-fwd").innerHTML = ICONS.fwd;
  $("#p-prev").innerHTML = ICONS.prev;
  $("#p-next").innerHTML = ICONS.next;
  $("#p-more").innerHTML = ICONS.more;
  setupMediaSession();
  if (location.hash === "#player") history.replaceState(null, "", "#/listen");
  await loadLibrary();
  rebuildIndex();
  const last = LS.get("last", null);
  if (last && index.has(last)) load(last, { autoplay: false });
  render();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Quand une nouvelle version du site est publiée, on recharge une fois pour l'afficher.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || reloaded || room.role || !audio.paused) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register("sw.js").then((reg) => reg.update()).catch(() => {});
  }
}
init();

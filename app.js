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

/* ================= Stockage : fichiers importés (IndexedDB) ================= */
const idb = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open("podcasts", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("files", { keyPath: "id" });
      r.onsuccess = () => res((this.db = r.result));
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const t = db.transaction("files", mode);
      const out = fn(t.objectStore("files"));
      t.oncomplete = () => res(out?.result ?? out);
      t.onerror = () => rej(t.error);
    });
  },
  all() { return this.tx("readonly", (s) => s.getAll()); },
  put(rec) { return this.tx("readwrite", (s) => s.put(rec)); },
  del(id) { return this.tx("readwrite", (s) => s.delete(id)); },
};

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

/* ================= Bibliothèque ================= */
const LOCAL_SHOW_ID = "local";
let shows = [];       // podcasts en ligne (library.json)
let localShow = null; // fichiers importés sur cet appareil
const index = new Map(); // id épisode -> { ep, show }

function rebuildIndex() {
  index.clear();
  for (const s of allShows()) for (const ep of s.episodes) index.set(ep.id, { ep, show: s });
}
const allShows = () => (localShow && localShow.episodes.length ? [...shows, localShow] : shows);
const findShow = (id) => allShows().find((s) => s.id === id);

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

async function loadLocal() {
  let files = [];
  try { files = await idb.all(); } catch { /* IndexedDB indisponible */ }
  files.sort((a, b) => a.added - b.added);
  localShow = {
    id: LOCAL_SHOW_ID,
    title: "Importés sur cet appareil",
    cover: null,
    local: true,
    episodes: files.map((f) => ({ id: f.id, title: f.title, size: f.size, local: true, blob: f.blob })),
  };
}

async function importFiles(fileList) {
  const files = [...fileList].filter((f) => f.type.startsWith("audio/") || /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i.test(f.name));
  if (!files.length) return toast("Aucun fichier audio sélectionné");
  navigator.storage?.persist?.();
  let n = 0;
  for (const f of files) {
    const id = `local:${crypto.randomUUID ? crypto.randomUUID() : Date.now() + Math.random()}`;
    const title = f.name.replace(/\.[^.]+$/, "").replace(/_+/g, " ").trim();
    try {
      await idb.put({ id, title, name: f.name, type: f.type, size: f.size, added: Date.now() + n, blob: f });
      n++;
    } catch (e) {
      toast("Espace insuffisant sur cet appareil");
      break;
    }
  }
  await loadLocal();
  rebuildIndex();
  render();
  if (n) toast(n > 1 ? `${n} épisodes importés` : "Épisode importé");
}

/* ================= Lecteur ================= */
const audio = $("#audio");
const SPEEDS = [1, 1.25, 1.5, 1.75, 2, 0.75];
let speed = LS.get("speed", 1);
let current = null; // { ep, show }
let objectUrl = null;
let pendingSeek = null;
let lastSave = 0;

// Synchrone, pour que play() parte dans le même geste (exigence d'iOS).
function srcFor(ep) {
  if (!ep.local) return ep.url;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(ep.blob);
  return objectUrl;
}

function load(id, { autoplay = true, fromStart = false } = {}) {
  const hit = index.get(id);
  if (!hit) return;
  if (current?.ep.id === id) {
    if (fromStart) audio.currentTime = 0;
    if (autoplay) audio.play().catch(() => {});
    return;
  }
  persistPosition(true);
  current = hit;
  LS.set("last", id);
  const p = prog(id);
  pendingSeek = fromStart || p.done ? 0 : p.pos;
  if (fromStart || p.done) setProg(id, { pos: 0, done: false });
  audio.src = srcFor(hit.ep);
  audio.playbackRate = speed;
  audio.defaultPlaybackRate = speed;
  updateNowPlaying();
  if (autoplay) audio.play().catch((e) => { if (e.name !== "AbortError") toast("Lecture impossible"); });
  render();
}

function persistPosition(force = false) {
  if (!current || !isFinite(audio.duration) || audio.currentTime === 0 && !force) return;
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
  const eps = current.show.episodes;
  const i = eps.findIndex((e) => e.id === current.ep.id);
  return eps[i + delta] || null;
}

function togglePlay() {
  if (!current) return;
  if (audio.paused) audio.play().catch(() => {}); else audio.pause();
}
function skip(sec) {
  if (!current) return;
  audio.currentTime = Math.max(0, Math.min((audio.duration || Infinity) - 0.5, audio.currentTime + sec));
}
function cycleSpeed() {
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

/* Media Session : contrôles sur l'écran verrouillé, les écouteurs, la voiture */
function updateNowPlaying() {
  if (!current) return;
  const art = artOf(current.show);
  $("#mini-title").textContent = $("#p-title").textContent = current.ep.title;
  $("#mini-show").textContent = $("#p-show").textContent = current.show.title;
  $("#mini-art").src = $("#p-art").src = art;
  $("#player-bg").style.backgroundImage = `url("${art}")`;
  $("#mini").classList.remove("hidden");
  document.title = `${current.ep.title} · Mes Podcasts`;
  if ("mediaSession" in navigator) {
    const src = art.startsWith("data:") ? art : new URL(art, location.href).href;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: current.ep.title,
      artist: current.show.title,
      album: current.show.title,
      artwork: [{ src, sizes: "512x512" }],
    });
  }
}
function setupMediaSession() {
  if (!("mediaSession" in navigator)) return;
  const ms = navigator.mediaSession;
  const on = (a, f) => { try { ms.setActionHandler(a, f); } catch { /* action non supportée */ } };
  on("play", () => audio.play());
  on("pause", () => audio.pause());
  on("seekbackward", (d) => skip(-(d.seekOffset || 15)));
  on("seekforward", (d) => skip(d.seekOffset || 30));
  on("seekto", (d) => { if (d.fastSeek && audio.fastSeek) audio.fastSeek(d.seekTime); else audio.currentTime = d.seekTime; updatePosition(); });
  on("stop", () => audio.pause());
  // Pas de "piste précédente / suivante" : iOS remplacerait alors les boutons -15 s / +30 s.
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

/* Mise à jour de l'interface du lecteur */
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
function updateControls() {
  const playing = !audio.paused;
  $("#mini-play").innerHTML = ICONS[playing ? "pause" : "play"];
  $("#p-play").innerHTML = ICONS[playing ? "pause" : "play"];
  $("#mini-play").setAttribute("aria-label", playing ? "Pause" : "Lecture");
  $("#p-play").setAttribute("aria-label", playing ? "Pause" : "Lecture");
  $("#player").classList.toggle("playing", playing);
  $("#p-speed").textContent = `${speed}×`;
  $("#p-speed").classList.toggle("on", speed !== 1);
  $("#p-prev").disabled = !neighbour(-1);
  $("#p-next").disabled = !neighbour(1);
  $("#p-prev").style.opacity = neighbour(-1) ? "" : ".3";
  $("#p-next").style.opacity = neighbour(1) ? "" : ".3";
  const sl = $("#p-sleep-label");
  if (!sleep) sl.textContent = "Minuteur";
  else if (sleep.endOfEpisode) sl.textContent = "Fin d'épisode";
  else sl.textContent = fmt((sleep.end - Date.now()) / 1000);
  $("#p-sleep").classList.toggle("on", !!sleep);
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = playing ? "playing" : "paused";
}

audio.addEventListener("loadedmetadata", () => {
  if (pendingSeek != null) {
    if (pendingSeek > 0 && pendingSeek < audio.duration - 5) audio.currentTime = pendingSeek;
    pendingSeek = null;
  }
  if (current) setProg(current.ep.id, { dur: audio.duration });
  updateTime();
  updatePosition();
});
audio.addEventListener("timeupdate", () => { updateTime(); persistPosition(); updatePosition(false); });
audio.addEventListener("play", () => { updateControls(); updatePosition(); });
audio.addEventListener("pause", () => { updateControls(); persistPosition(true); refreshLists(); });
audio.addEventListener("ratechange", () => updatePosition());
audio.addEventListener("seeked", () => { updatePosition(); persistPosition(true); });
audio.addEventListener("ended", () => {
  if (!current) return;
  setProg(current.ep.id, { pos: 0, done: true });
  if (sleep?.endOfEpisode) { setSleep(null); render(); return; }
  const nxt = neighbour(1);
  if (nxt && !prog(nxt.id).done) load(nxt.id);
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
$("#p-prev").addEventListener("click", () => { const n = neighbour(-1); if (n) load(n.id); });
$("#p-next").addEventListener("click", () => { const n = neighbour(1); if (n) load(n.id); });
$("#p-speed").addEventListener("click", cycleSpeed);
$("#p-sleep").addEventListener("click", sleepMenu);
$("#p-share").addEventListener("click", shareApp);
$("#player-close").addEventListener("click", closePlayer);
const seekEl = $("#p-seek");
seekEl.addEventListener("input", () => {
  seeking = true;
  const d = audio.duration || 0;
  const t = (seekEl.value / 1000) * d;
  seekEl.style.setProperty("--p", `${seekEl.value / 10}%`);
  $("#p-cur").textContent = fmt(t);
  $("#p-rem").textContent = `-${fmt(d - t)}`;
});
seekEl.addEventListener("change", () => {
  if (isFinite(audio.duration)) audio.currentTime = (seekEl.value / 1000) * audio.duration;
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
  if (e.target.matches("input:not([type=range])")) return;
  if (e.code === "Space") { e.preventDefault(); togglePlay(); }
  else if (e.code === "ArrowLeft") skip(-15);
  else if (e.code === "ArrowRight") skip(30);
  else if (e.code === "Escape") closePlayer();
});

/* ================= Feuille d'actions ================= */
function sheet(title, actions) {
  const wrap = document.createElement("div");
  wrap.className = "sheet-backdrop";
  wrap.innerHTML = `<div class="sheet"><div class="group">${title ? `<div class="head">${esc(title)}</div>` : ""}${actions
    .map((a, i) => `<button data-i="${i}" class="${a.danger ? "danger" : ""}">${esc(a.label)}</button>`)
    .join("")}</div><div class="group"><button class="cancel">Annuler</button></div></div>`;
  wrap.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b && e.target !== wrap) return;
    wrap.remove();
    if (b?.dataset.i) actions[+b.dataset.i].run();
  });
  document.body.appendChild(wrap);
}

function episodeMenu(id) {
  const hit = index.get(id);
  if (!hit) return;
  const p = prog(id);
  const acts = [
    { label: "Écouter depuis le début", run: () => load(id, { fromStart: true }) },
    p.done
      ? { label: "Marquer comme non écouté", run: () => { setProg(id, { done: false, pos: 0 }); render(); } }
      : { label: "Marquer comme écouté", run: () => { setProg(id, { done: true, pos: 0 }); render(); } },
  ];
  if (hit.ep.local) {
    acts.push({
      label: "Supprimer de cet appareil", danger: true,
      run: async () => {
        if (current?.ep.id === id) { audio.pause(); audio.removeAttribute("src"); audio.load(); current = null; $("#mini").classList.add("hidden"); }
        await idb.del(id);
        delete progress[id]; saveProgress();
        await loadLocal(); rebuildIndex(); render();
        toast("Supprimé");
      },
    });
  }
  sheet(hit.ep.title, acts);
}

/* ================= Partage & installation ================= */
const appUrl = () => location.href.split("#")[0];
async function shareApp() {
  const data = { title: "Mes Podcasts", text: "Mes podcasts, sur tous mes appareils", url: appUrl() };
  try {
    if (navigator.share) await navigator.share(data);
    else { await navigator.clipboard.writeText(data.url); toast("Lien copié"); }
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
  if (h.startsWith("show/")) return { name: "show", id: decodeURIComponent(h.slice(5)) };
  if (["listen", "library", "device"].includes(h)) return { name: h };
  return { name: tab };
}

function remainingText(ep) {
  const p = prog(ep.id);
  if (p.done) return `<span class="done">${icon("check", "ic")}</span> Écouté`;
  if (p.pos > 0 && p.dur) return `<span class="pbar"><div style="width:${(p.pos / p.dur) * 100}%"></div></span>${fmtLong(p.dur - p.pos)} restantes`;
  if (p.dur) return fmtLong(p.dur);
  return ep.size ? fmtSize(ep.size) : "";
}

function episodeRow(ep, show, i, withThumb = false) {
  const isCur = current?.ep.id === ep.id;
  const p = prog(ep.id);
  const lead = withThumb
    ? `<img class="thumb" src="${esc(artOf(show))}" alt="" loading="lazy">`
    : `<span class="num ${isCur ? "playing" : ""}">${isCur && !audio.paused ? "♫" : !p.done && !p.pos ? '<span class="dot"></span>' : i + 1}</span>`;
  return `<li><div class="ep ${isCur ? "current" : ""}">
    ${lead}
    <button class="body" data-play="${esc(ep.id)}" style="text-align:left">
      <div class="t">${esc(ep.title)}</div>
      <div class="m">${withThumb ? esc(show.title) + " · " : ""}${remainingText(ep)}</div>
    </button>
    <button class="more" data-menu="${esc(ep.id)}" aria-label="Options">${ICONS.more}</button>
  </div></li>`;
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
    <p>Ajoute tes fichiers dans le dossier <b>audio/</b> du site (un sous-dossier par podcast),<br>ou importe-les directement sur cet appareil.</p>
    <div class="row-btns" style="justify-content:center"><button class="btn" data-act="import">${icon("plus")}Importer des fichiers</button></div>
  </div>`;
}

function viewListen() {
  const inProgress = [...index.values()]
    .filter(({ ep }) => { const p = prog(ep.id); return p.pos > 0 && !p.done; })
    .sort((a, b) => prog(b.ep.id).at - prog(a.ep.id).at)
    .slice(0, 12);
  const upNext = [];
  for (const s of allShows()) {
    const ep = s.episodes.find((e) => !prog(e.id).done && !(prog(e.id).pos > 0));
    if (ep) upNext.push({ ep, show: s });
  }
  let html = `<h1 class="large-title">Écouter</h1>${installTip()}`;
  if (!allShows().length) return html + emptyLibrary();
  if (inProgress.length) {
    html += `<h2 class="section-title">Reprendre</h2><div class="shelf">${inProgress
      .map(({ ep, show }) => {
        const p = prog(ep.id);
        return `<button class="card" data-play="${esc(ep.id)}">
          <img class="art" src="${esc(artOf(show))}" alt="" loading="lazy">
          <div class="bar"><div style="width:${p.dur ? (p.pos / p.dur) * 100 : 0}%"></div></div>
          <div class="t">${esc(ep.title)}</div>
          <div class="s">${p.dur ? fmtLong(p.dur - p.pos) + " restantes" : esc(show.title)}</div>
        </button>`;
      })
      .join("")}</div>`;
  }
  if (upNext.length) {
    html += `<h2 class="section-title">À écouter ensuite</h2><ul class="list">${upNext.map(({ ep, show }, i) => episodeRow(ep, show, i, true)).join("")}</ul>`;
  }
  html += `<h2 class="section-title">Tes podcasts <a class="link" href="#/library">Tout voir</a></h2><div class="shelf">${allShows().map(showCard).join("")}</div>`;
  return html;
}

function viewLibrary() {
  let html = `<h1 class="large-title">Bibliothèque</h1>`;
  if (!allShows().length) return html + emptyLibrary();
  return html + `<div class="grid">${allShows().map(showCard).join("")}</div>`;
}

function viewShow(id) {
  const s = findShow(id);
  if (!s) return `<a class="back" href="#/library">${icon("chevron")}Bibliothèque</a><div class="empty"><h3>Podcast introuvable</h3></div>`;
  const firstUnplayed = s.episodes.find((e) => !prog(e.id).done) || s.episodes[0];
  const resume = firstUnplayed && prog(firstUnplayed.id).pos > 0;
  const total = s.episodes.reduce((t, e) => t + (prog(e.id).dur || 0), 0);
  return `<a class="back" href="#/${s.local ? "device" : "library"}">${icon("chevron")}${s.local ? "Sur l'appareil" : "Bibliothèque"}</a>
    <div class="show-head">
      <img class="art" src="${esc(artOf(s))}" alt="">
      <div>
        <h1>${esc(s.title)}</h1>
        <p>${s.episodes.length} épisode${s.episodes.length > 1 ? "s" : ""}${total ? ` · ${fmtLong(total)}` : ""}</p>
      </div>
    </div>
    <div class="row-btns">
      ${firstUnplayed ? `<button class="btn primary" data-play="${esc(firstUnplayed.id)}">${icon("play")}${resume ? "Reprendre" : "Écouter"}</button>` : ""}
      ${s.local ? `<button class="btn" data-act="import">${icon("plus")}Ajouter</button>` : ""}
    </div>
    <ul class="list">${s.episodes.map((e, i) => episodeRow(e, s, i)).join("")}</ul>`;
}

function viewDevice() {
  const eps = localShow?.episodes || [];
  const size = eps.reduce((t, e) => t + (e.size || 0), 0);
  let html = `<h1 class="large-title">Sur l'appareil</h1>
    <p style="color:var(--text-2);margin-top:-6px;line-height:1.45">Importe des fichiers audio directement sur cet appareil : ils restent disponibles même hors connexion, mais seulement ici.</p>
    <div class="row-btns"><button class="btn primary" data-act="import">${icon("plus")}Importer des fichiers</button></div>`;
  if (eps.length) {
    html += `<ul class="list">${eps.map((e, i) => episodeRow(e, localShow, i)).join("")}</ul>
      <p class="storage-note">${eps.length} fichier${eps.length > 1 ? "s" : ""} · ${fmtSize(size)}</p>`;
  }
  html += `<h2 class="section-title">Partager l'appli</h2>
    <div class="row-btns"><button class="btn" data-act="share">${icon("share")}Envoyer le lien</button></div>
    ${installTip()}`;
  return html;
}

function render() {
  const r = currentRoute();
  if (r.name !== "show") tab = r.name;
  const view = $("#view");
  const html = r.name === "show" ? viewShow(r.id) : r.name === "library" ? viewLibrary() : r.name === "device" ? viewDevice() : viewListen();
  view.innerHTML = html;
  const activeTab = r.name === "show" ? (findShow(r.id)?.local ? "device" : "library") : r.name;
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.tab === activeTab));
  updateControls();
}
function refreshLists() {
  if (!$("#player").classList.contains("open")) render();
}

$("#view").addEventListener("click", (e) => {
  const play = e.target.closest("[data-play]");
  const menu = e.target.closest("[data-menu]");
  const act = e.target.closest("[data-act]");
  if (menu) return episodeMenu(menu.dataset.menu);
  if (play) {
    const id = play.dataset.play;
    if (current?.ep.id === id && !audio.paused) return openPlayer();
    load(id);
    return;
  }
  if (act?.dataset.act === "import") $("#file-input").click();
  if (act?.dataset.act === "share") shareApp();
  if (act?.dataset.act === "install" && installPrompt) { installPrompt.prompt(); installPrompt = null; }
});
document.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => {
    const target = `#/${t.dataset.tab}`;
    if (location.hash === target) window.scrollTo({ top: 0, behavior: "smooth" });
    else location.hash = target;
  })
);
$("#file-input").addEventListener("change", (e) => { importFiles(e.target.files); e.target.value = ""; });
// Glisser-déposer des fichiers sur ordinateur
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => { e.preventDefault(); if (e.dataTransfer?.files?.length) importFiles(e.dataTransfer.files); });

/* ================= Démarrage ================= */
async function init() {
  paintIcons();
  $("#mini-fwd").innerHTML = ICONS.fwd;
  $("#p-back").innerHTML = ICONS.back;
  $("#p-fwd").innerHTML = ICONS.fwd;
  $("#p-prev").innerHTML = ICONS.prev;
  $("#p-next").innerHTML = ICONS.next;
  $("#p-share").innerHTML = ICONS.share;
  setupMediaSession();
  if (location.hash === "#player") history.replaceState(null, "", "#/listen");
  await Promise.all([loadLibrary(), loadLocal()]);
  rebuildIndex();
  const last = LS.get("last", null);
  if (last && index.has(last)) load(last, { autoplay: false });
  render();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
init();

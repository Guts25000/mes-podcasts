// Page de gestion : ajoute / modifie des épisodes en écrivant directement dans le dépôt GitHub.
// Accès protégé par une clé GitHub (fine-grained token) que seul le propriétaire possède.

const API = window.GH_API || "https://api.github.com";
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtSize = (b) => (b >= 1e9 ? `${(b / 1e9).toFixed(1)} Go` : b >= 1e6 ? `${(b / 1e6).toFixed(1)} Mo` : `${Math.max(1, Math.round(b / 1e3))} ko`);
const MAX_BYTES = 100 * 1024 * 1024; // limite GitHub par fichier
const WARN_BYTES = 50 * 1024 * 1024;
const AUDIO_RE = /\.(mp3|m4a|aac|ogg|opus|wav|flac)$/i;

let toastTimer;
function toast(msg, ms = 2600) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), ms);
}

/* ---------- Dépôt et clé ---------- */
function repoInfo() {
  const saved = localStorage.getItem("admin_repo");
  if (saved && saved.includes("/")) { const [owner, repo] = saved.split("/"); return { owner, repo }; }
  const owner = location.hostname.endsWith(".github.io") ? location.hostname.split(".")[0] : "Guts25000";
  const seg = location.pathname.split("/").filter(Boolean)[0];
  const repo = location.hostname.endsWith(".github.io") && seg && !seg.endsWith(".html") ? seg : "mes-podcasts";
  return { owner, repo };
}
const { owner: OWNER, repo: REPO } = repoInfo();
let token = localStorage.getItem("admin_token") || "";
const BRANCH = "main";
const encPath = (p) => p.split("/").map(encodeURIComponent).join("/");

async function gh(path, { method = "GET", body } = {}) {
  const r = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) {
    let msg = `${r.status}`;
    try { msg = friendly((await r.json()).message || msg); } catch { /* ignore */ }
    const err = new Error(msg);
    err.status = r.status;
    throw err;
  }
  return r.status === 204 ? null : r.json();
}
const repoPath = (p) => `/repos/${OWNER}/${REPO}${p}`;
const NO_WRITE = "Ta clé ne peut pas écrire dans le dépôt : recrée-la avec la permission « Contents : Read and write » (voir les étapes).";
const friendly = (msg) => (/not accessible by (personal access|integration)/i.test(String(msg)) ? NO_WRITE : msg);

// Envoi d'un fichier (blob git) avec barre de progression
function readBase64(blob) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result).split(",")[1] || "");
    fr.onerror = () => rej(fr.error);
    fr.readAsDataURL(blob);
  });
}
async function uploadBlob(blob, onProgress) {
  const content = await readBase64(blob);
  return new Promise((res, rej) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}${repoPath("/git/blobs")}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Accept", "application/vnd.github+json");
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress?.(e.loaded / e.total); };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) res(JSON.parse(xhr.responseText).sha);
      else { let m = xhr.status; try { m = friendly(JSON.parse(xhr.responseText).message); } catch { /* ignore */ } const e = new Error(m); e.status = xhr.status; rej(e); }
    };
    xhr.onerror = () => rej(new Error("Connexion interrompue"));
    xhr.send(JSON.stringify({ content, encoding: "base64" }));
  });
}
async function textBlob(text) {
  return (await gh(repoPath("/git/blobs"), { method: "POST", body: { content: text, encoding: "utf-8" } })).sha;
}
async function readMeta(folder, ref) {
  try {
    const f = await gh(repoPath(`/contents/${encPath(`audio/${folder}/meta.json`)}?ref=${ref}`));
    const bytes = Uint8Array.from(atob(f.content.replace(/\n/g, "")), (c) => c.charCodeAt(0));
    const meta = JSON.parse(new TextDecoder().decode(bytes));
    meta.episodes ||= {};
    return meta;
  } catch (e) {
    if (e.status === 404) return { episodes: {} };
    throw e;
  }
}

/* Un commit avec plusieurs changements.
   build(head) renvoie les entrées d'arbre ; relancé une fois si le dépôt a bougé entre-temps. */
async function commit(message, build) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const ref = await gh(repoPath(`/git/ref/heads/${BRANCH}`));
    const head = ref.object.sha;
    const base = await gh(repoPath(`/git/commits/${head}`));
    const entries = await build(head);
    const tree = await gh(repoPath("/git/trees"), { method: "POST", body: { base_tree: base.tree.sha, tree: entries } });
    const c = await gh(repoPath("/git/commits"), { method: "POST", body: { message, tree: tree.sha, parents: [head] } });
    try {
      await gh(repoPath(`/git/refs/heads/${BRANCH}`), { method: "PATCH", body: { sha: c.sha } });
      return c.sha;
    } catch (e) {
      if (attempt === 0 && (e.status === 422 || e.status === 409)) continue;
      throw e;
    }
  }
}
const fileEntry = (path, sha) => ({ path, mode: "100644", type: "blob", sha });

/* ---------- Images ---------- */
async function squareJpeg(file, size = 600) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = Math.min(size, s);
  c.getContext("2d").drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, c.width, c.height);
  return new Promise((res) => c.toBlob(res, "image/jpeg", 0.86));
}
function pickImage() {
  return new Promise((res) => {
    const i = document.createElement("input");
    i.type = "file"; i.accept = "image/*";
    i.onchange = () => res(i.files[0] || null);
    i.click();
  });
}

/* ---------- Bibliothèque en ligne ---------- */
let library = { shows: [] };
async function loadLibrary() {
  try { library = await (await fetch(`library.json?t=${Date.now()}`, { cache: "no-store" })).json(); }
  catch { library = { shows: [] }; }
  library.shows ||= [];
  for (const s of library.shows) {
    s.folder ??= s.id.replace(/^audio\/?/, "");
    for (const e of s.episodes) e.file ??= e.id.split("/").pop();
  }
  $("#show-list").innerHTML = library.shows.filter((s) => s.folder).map((s) => `<option value="${esc(s.folder)}">`).join("");
  refreshTagList();
}
function knownTags() {
  const set = new Set();
  for (const s of library.shows) for (const e of s.episodes) for (const t of e.tags || []) set.add(t);
  for (const p of pending) for (const t of p.tags) set.add(t);
  return [...set].sort((a, b) => a.localeCompare(b, "fr"));
}
function refreshTagList() { $("#tag-list").innerHTML = knownTags().map((t) => `<option value="${esc(t)}">`).join(""); }

/* ---------- Champ de tags ---------- */
function tagBox(tags, onChange) {
  const box = document.createElement("div");
  box.className = "tag-box";
  let drawing = false;
  const draw = () => {
    drawing = true;
    box.innerHTML = tags.map((t, i) => `<span class="tag-pill">${esc(t)}<button type="button" data-i="${i}" aria-label="Retirer">×</button></span>`).join("")
      + `<input list="tag-list" placeholder="${tags.length ? "" : "Ajouter un tag (Entrée)"}" enterkeyhint="done">`;
    const input = $("input", box);
    const add = () => {
      if (drawing || !input.value.trim()) return;
      const vals = input.value.split(",").map((v) => v.trim()).filter(Boolean);
      input.value = "";
      for (const v of vals) if (!tags.some((t) => t.toLowerCase() === v.toLowerCase())) tags.push(v);
      if (vals.length) { onChange(tags); draw(); refreshTagList(); $("input", box).focus(); }
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
      else if (e.key === "Backspace" && !input.value && tags.length) { tags.pop(); onChange(tags); draw(); $("input", box).focus(); }
    });
    input.addEventListener("change", add);
    input.addEventListener("blur", add);
    drawing = false;
  };
  box.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (b) { tags.splice(+b.dataset.i, 1); onChange(tags); draw(); }
    else $("input", box)?.focus();
  });
  draw();
  return box;
}

/* ---------- Carte d'édition (nouvel épisode ou existant) ---------- */
function coverBox(item, onSet) {
  const el = document.createElement("div");
  el.className = "cover";
  const paint = () => {
    const url = item.coverUrl || item.currentCover;
    el.style.backgroundImage = url ? `url("${url}")` : "";
    el.classList.toggle("has", !!url);
    el.textContent = url ? "" : "Image (facultatif) : glisse-la ici ou clique";
  };
  const set = async (file) => {
    if (!file || !file.type.startsWith("image/")) return toast("Ce n'est pas une image");
    item.coverBlob = await squareJpeg(file);
    if (item.coverUrl) URL.revokeObjectURL(item.coverUrl);
    item.coverUrl = URL.createObjectURL(item.coverBlob);
    paint(); onSet?.();
  };
  el.addEventListener("click", async () => set(await pickImage()));
  el.addEventListener("dragover", (e) => { e.preventDefault(); e.stopPropagation(); el.classList.add("over"); });
  el.addEventListener("dragleave", () => el.classList.remove("over"));
  el.addEventListener("drop", (e) => {
    e.preventDefault(); e.stopPropagation(); el.classList.remove("over");
    const f = [...(e.dataTransfer?.files || [])].find((x) => x.type.startsWith("image/"));
    set(f);
  });
  paint();
  return el;
}

/* ---------- Nouveaux épisodes ---------- */
let pending = [];
let publishing = false;
let statusMsg = "";
const cleanTitle = (name) => name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
const safeName = (name) => name.replace(/[\\/:*?"<>|#%\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim();
const safeFolder = (name) => safeName(name).replace(/^\.+/, "") || "Divers";

function addFiles(list) {
  statusMsg = "";
  const files = [...list].filter((f) => f.type.startsWith("audio/") || AUDIO_RE.test(f.name));
  if (!files.length) return toast("Aucun fichier audio");
  const lastShow = localStorage.getItem("admin_last_show") || library.shows.find((s) => s.folder)?.folder || "";
  for (const file of files) {
    pending.push({ uid: Math.random().toString(36).slice(2), file, title: cleanTitle(file.name), show: lastShow, tags: [], coverBlob: null, coverUrl: null, progress: 0, status: "" });
  }
  renderPending();
}

function renderPending() {
  const wrap = $("#pending");
  wrap.innerHTML = "";
  for (const p of pending) {
    const el = document.createElement("div");
    el.className = `item${p.status === "done" ? " done" : ""}`;
    const tooBig = p.file.size > MAX_BYTES;
    const big = p.file.size > WARN_BYTES;
    el.appendChild(coverBox(p));
    const fields = document.createElement("div");
    fields.className = "fields";
    fields.innerHTML = `
      <div class="file-name ${tooBig ? "err" : big ? "warn" : ""}">${esc(p.file.name)} · ${fmtSize(p.file.size)}${tooBig ? " · trop gros (100 Mo max)" : big ? " · gros fichier, l'envoi peut être long" : ""}</div>
      <label class="field"><span>Titre</span><input data-k="title" value="${esc(p.title)}"></label>
      <label class="field"><span>Podcast (dossier)</span><input data-k="show" list="show-list" value="${esc(p.show)}" placeholder="Nom du podcast"></label>
      <div class="field" data-tags><span>Tags</span></div>
      ${p.status === "upload" ? `<div class="progress"><div style="width:${Math.round(p.progress * 100)}%"></div></div>` : ""}`;
    $("[data-tags]", fields).appendChild(tagBox(p.tags, (t) => { p.tags = t; }));
    fields.addEventListener("input", (e) => { const k = e.target.dataset.k; if (k) p[k] = e.target.value; });
    el.appendChild(fields);
    if (!publishing) {
      const rm = document.createElement("button");
      rm.className = "remove"; rm.textContent = "×"; rm.setAttribute("aria-label", "Retirer");
      rm.onclick = () => { pending = pending.filter((x) => x !== p); renderPending(); };
      el.appendChild(rm);
    }
    p.el = el;
    wrap.appendChild(el);
  }
  const todo = pending.filter((p) => p.status !== "done");
  $("#publish-bar").classList.toggle("hidden", !todo.length);
  $("#publish").disabled = publishing;
  if (!publishing) $("#publish-status").textContent = statusMsg || `${todo.length} épisode${todo.length > 1 ? "s" : ""} prêt${todo.length > 1 ? "s" : ""} à publier`;
}
function setProgress(p, v) {
  p.progress = v;
  const bar = p.el?.querySelector(".progress > div");
  if (bar) bar.style.width = `${Math.round(v * 100)}%`;
}

async function publish() {
  const todo = pending.filter((p) => p.status !== "done");
  if (!todo.length) return;
  for (const p of todo) {
    if (!p.show.trim()) return toast("Indique le podcast de chaque épisode");
    if (p.file.size > MAX_BYTES) return toast(`« ${p.file.name} » dépasse 100 Mo`);
  }
  publishing = true;
  localStorage.setItem("admin_last_show", todo[todo.length - 1].show.trim());
  const status = $("#publish-status");
  try {
    // 1. Envoi des fichiers (une seule fois, réutilisés si le commit doit être refait)
    const existing = new Map(library.shows.map((s) => [s.folder, new Set(s.episodes.map((e) => e.file))]));
    for (const [i, p] of todo.entries()) {
      p.folder = safeFolder(p.show);
      const taken = existing.get(p.folder) || new Set();
      let name = safeName(p.file.name) || `episode-${Date.now()}.mp3`;
      const dot = name.lastIndexOf(".");
      for (let n = 2; taken.has(name); n++) name = `${name.slice(0, dot).replace(/ \(\d+\)$/, "")} (${n})${name.slice(dot)}`;
      taken.add(name);
      existing.set(p.folder, taken);
      p.name = name;
      p.status = "upload";
      renderPending();
      status.textContent = `Envoi ${i + 1}/${todo.length} : ${p.title}`;
      if (!p.audioSha) p.audioSha = await uploadBlob(p.file, (v) => setProgress(p, v * 0.95));
      if (p.coverBlob && !p.coverSha) p.coverSha = await uploadBlob(p.coverBlob);
      setProgress(p, 1);
    }
    // 2. Un seul commit : fichiers + meta.json de chaque podcast
    status.textContent = "Publication…";
    const n = todo.length;
    await commit(`Ajoute ${n} épisode${n > 1 ? "s" : ""} (${[...new Set(todo.map((p) => p.folder))].join(", ")})`, async (head) => {
      const entries = [];
      const metas = new Map();
      for (const p of todo) {
        const base = `audio/${p.folder}`;
        entries.push(fileEntry(`${base}/${p.name}`, p.audioSha));
        if (!metas.has(p.folder)) metas.set(p.folder, await readMeta(p.folder, head));
        const m = { title: p.title.trim() || cleanTitle(p.name), added: new Date().toISOString() };
        if (p.tags.length) m.tags = [...p.tags];
        if (p.coverSha) {
          m.cover = `covers/${p.name.replace(/\.[^.]+$/, "")}.jpg`;
          entries.push(fileEntry(`${base}/${m.cover}`, p.coverSha));
        }
        metas.get(p.folder).episodes[p.name] = m;
      }
      for (const [folder, meta] of metas) entries.push(fileEntry(`audio/${folder}/meta.json`, await textBlob(JSON.stringify(meta, null, 2) + "\n")));
      return entries;
    });
    for (const p of todo) p.status = "done";
    statusMsg = "Publié ! Visible dans l'appli dans environ une minute.";
    toast("Publié ! Visible dans environ une minute", 4000);
    setTimeout(() => { pending = pending.filter((p) => p.status !== "done"); statusMsg = ""; renderPending(); }, 4000);
    scheduleRefresh();
  } catch (e) {
    for (const p of todo) if (p.status === "upload") p.status = "";
    statusMsg = `Échec : ${e.message}`;
    toast(`Échec de la publication : ${e.message}`, 5000);
  } finally {
    publishing = false;
    $("#publish").disabled = false;
    renderPending();
    $("#publish-bar").classList.remove("hidden");
  }
}
let refreshTimer;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(async () => { await loadLibrary(); renderExisting(); }, 75000);
}

/* ---------- Épisodes existants ---------- */
let editing = null; // id de l'épisode en cours de modification

function renderExisting() {
  const wrap = $("#existing");
  const shows = library.shows.filter((s) => s.episodes.length);
  if (!shows.length) { wrap.innerHTML = `<p class="muted">Aucun épisode en ligne pour l'instant.</p>`; return; }
  wrap.innerHTML = "";
  for (const s of shows) {
    const g = document.createElement("div");
    g.className = "show-group";
    g.innerHTML = `<h3>${s.cover ? `<img src="${esc(s.cover)}" alt="">` : ""}<span style="flex:1">${esc(s.title)}</span><button class="link-btn" data-cover>Pochette du podcast</button></h3>`;
    $("[data-cover]", g).onclick = () => changeShowCover(s);
    for (const e of s.episodes) {
      const row = document.createElement("div");
      row.innerHTML = `<div class="ex">
        <img src="${esc(e.cover || s.cover || "icons/icon-192.png")}" alt="">
        <div class="body"><div class="t">${esc(e.title)}</div>
          <div class="m">${e.size ? fmtSize(e.size) : ""}${(e.tags || []).map((t) => `<span class="chip small">${esc(t)}</span>`).join("")}</div></div>
        <button data-edit>${editing === e.id ? "Fermer" : "Modifier"}</button></div>`;
      $("[data-edit]", row).onclick = () => { editing = editing === e.id ? null : e.id; renderExisting(); };
      if (editing === e.id) row.appendChild(editor(s, e));
      g.appendChild(row);
    }
    wrap.appendChild(g);
  }
}

function editor(show, ep) {
  const item = { title: ep.title, tags: [...(ep.tags || [])], coverBlob: null, coverUrl: null, currentCover: ep.cover || null };
  const box = document.createElement("div");
  box.className = "ex-edit";
  const el = document.createElement("div");
  el.className = "item";
  el.appendChild(coverBox(item));
  const fields = document.createElement("div");
  fields.className = "fields";
  fields.innerHTML = `
    <label class="field"><span>Titre</span><input data-k="title" value="${esc(item.title)}"></label>
    <div class="field" data-tags><span>Tags</span></div>
    <div class="actions">
      <button class="btn small danger" data-del>Supprimer</button>
      ${ep.cover ? `<button class="btn small" data-nocover>Retirer l'image</button>` : ""}
      <button class="btn small primary" data-save>Enregistrer</button>
    </div>`;
  $("[data-tags]", fields).appendChild(tagBox(item.tags, (t) => { item.tags = t; }));
  fields.addEventListener("input", (e) => { if (e.target.dataset.k) item[e.target.dataset.k] = e.target.value; });
  const busy = (b, txt) => { fields.querySelectorAll("button").forEach((x) => (x.disabled = b)); if (txt) toast(txt); };

  $("[data-save]", fields).onclick = async () => {
    busy(true, "Enregistrement…");
    try {
      const coverSha = item.coverBlob ? await uploadBlob(item.coverBlob) : null;
      await commit(`Modifie « ${item.title} »`, async (head) => {
        const meta = await readMeta(show.folder, head);
        const m = meta.episodes[ep.file] || {};
        m.title = item.title.trim() || ep.title;
        if (item.tags.length) m.tags = [...item.tags]; else delete m.tags;
        const entries = [];
        if (coverSha) {
          m.cover = `covers/${ep.file.replace(/\.[^.]+$/, "")}.jpg`;
          entries.push(fileEntry(`audio/${show.folder}/${m.cover}`, coverSha));
        }
        meta.episodes[ep.file] = m;
        entries.push(fileEntry(`audio/${show.folder}/meta.json`, await textBlob(JSON.stringify(meta, null, 2) + "\n")));
        return entries;
      });
      Object.assign(ep, { title: item.title, tags: [...item.tags] });
      if (item.coverUrl) ep.cover = item.coverUrl;
      editing = null;
      renderExisting();
      toast("Enregistré ! Visible dans environ une minute", 4000);
      scheduleRefresh();
    } catch (e) { busy(false); toast(`Échec : ${e.message}`, 5000); }
  };

  $("[data-nocover]", fields)?.addEventListener("click", async () => {
    busy(true, "Enregistrement…");
    try {
      await commit(`Retire l'image de « ${ep.title} »`, async (head) => {
        const meta = await readMeta(show.folder, head);
        const m = meta.episodes[ep.file] || {};
        const entries = [];
        if (m.cover) entries.push({ path: `audio/${show.folder}/${m.cover}`, mode: "100644", type: "blob", sha: null });
        delete m.cover;
        meta.episodes[ep.file] = m;
        entries.push(fileEntry(`audio/${show.folder}/meta.json`, await textBlob(JSON.stringify(meta, null, 2) + "\n")));
        return entries;
      });
      delete ep.cover; editing = null; renderExisting();
      toast("Image retirée");
      scheduleRefresh();
    } catch (e) { busy(false); toast(`Échec : ${e.message}`, 5000); }
  });

  const del = $("[data-del]", fields);
  del.onclick = async () => {
    if (!del.dataset.confirm) {
      del.dataset.confirm = "1";
      del.textContent = "Confirmer la suppression";
      setTimeout(() => { delete del.dataset.confirm; del.textContent = "Supprimer"; }, 5000);
      return;
    }
    busy(true, "Suppression…");
    try {
      await commit(`Supprime « ${ep.title} »`, async (head) => {
        const meta = await readMeta(show.folder, head);
        const m = meta.episodes[ep.file] || {};
        const entries = [{ path: `audio/${show.folder}/${ep.file}`, mode: "100644", type: "blob", sha: null }];
        if (m.cover) entries.push({ path: `audio/${show.folder}/${m.cover}`, mode: "100644", type: "blob", sha: null });
        delete meta.episodes[ep.file];
        if (Object.keys(meta.episodes).length || Object.keys(meta).length > 1) {
          entries.push(fileEntry(`audio/${show.folder}/meta.json`, await textBlob(JSON.stringify(meta, null, 2) + "\n")));
        }
        return entries;
      });
      show.episodes = show.episodes.filter((x) => x !== ep);
      editing = null; renderExisting();
      toast("Épisode supprimé");
      scheduleRefresh();
    } catch (e) { busy(false); toast(`Échec : ${e.message}`, 5000); }
  };
  el.appendChild(fields);
  box.appendChild(el);
  return box;
}

async function changeShowCover(show) {
  const f = await pickImage();
  if (!f) return;
  toast("Envoi de la pochette…");
  try {
    const blob = await squareJpeg(f, 800);
    const sha = await uploadBlob(blob);
    await commit(`Pochette de « ${show.title} »`, async () => [fileEntry(`audio/${show.folder}/cover.jpg`, sha)]);
    show.cover = URL.createObjectURL(blob);
    renderExisting();
    toast("Pochette mise à jour ! Visible dans environ une minute", 4000);
    scheduleRefresh();
  } catch (e) { toast(`Échec : ${e.message}`, 5000); }
}

/* ---------- Connexion ---------- */
// Vérifie la lecture ET l'écriture : un petit blob de test, jamais relié au dépôt (sans effet visible).
async function checkToken() {
  const repo = await gh(repoPath(""));
  await textBlob("test d'accès en écriture\n");
  return repo;
}
async function showApp() {
  $("#login").classList.add("hidden");
  $("#app").classList.remove("hidden");
  $("#who").textContent = `Dépôt ${OWNER}/${REPO}`;
  await loadLibrary();
  renderExisting();
}
function showLogin(msg) {
  $("#app").classList.add("hidden");
  $("#login").classList.remove("hidden");
  $("#repo-name").textContent = REPO;
  if (msg) toast(msg, 5000);
}
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  token = $("#token").value.trim();
  if (!token) return;
  try {
    await checkToken();
    localStorage.setItem("admin_token", token);
    $("#token").value = "";
    toast("Connecté");
    showApp();
  } catch (err) {
    token = "";
    const msg = err.status === 401 ? "Clé invalide ou expirée."
      : err.status === 404 ? `Cette clé n'a pas accès au dépôt ${REPO} : choisis-le dans « Only select repositories ».`
      : err.message;
    $("#login-error").textContent = msg;
    $("#login-error").classList.remove("hidden");
  }
});
$("#logout").addEventListener("click", () => { localStorage.removeItem("admin_token"); token = ""; showLogin("Déconnecté"); });

/* ---------- Glisser-déposer ---------- */
const drop = $("#drop");
$("#files").addEventListener("change", (e) => { addFiles(e.target.files); e.target.value = ""; });
document.addEventListener("dragover", (e) => { e.preventDefault(); if (!$("#app").classList.contains("hidden")) drop.classList.add("over"); });
document.addEventListener("dragleave", (e) => { if (!e.relatedTarget) drop.classList.remove("over"); });
document.addEventListener("drop", (e) => {
  e.preventDefault();
  drop.classList.remove("over");
  if ($("#app").classList.contains("hidden") || publishing) return;
  if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files);
});
$("#publish").addEventListener("click", publish);
window.addEventListener("beforeunload", (e) => { if (publishing) { e.preventDefault(); e.returnValue = ""; } });

/* ---------- Démarrage ---------- */
(async () => {
  if (!token) return showLogin();
  try { await checkToken(); showApp(); }
  catch (err) {
    if (err.status === 401 || err.status === 403 || err.status === 404) { localStorage.removeItem("admin_token"); token = ""; showLogin(err.status === 401 ? "Ta clé a expiré, reconnecte-toi" : err.message); }
    else showApp();
  }
})();

#!/usr/bin/env node
// Génère library.json à partir du dossier audio/.
// Structure attendue :
//   audio/<Nom du podcast>/<épisode>.mp3   (aussi .m4a, .aac, .ogg, .opus, .wav, .flac)
//   audio/<Nom du podcast>/cover.jpg       (optionnel : pochette du podcast)
//   audio/<Nom du podcast>/meta.json       (optionnel, écrit par la page admin) :
//     { "episodes": { "<fichier.mp3>": { "title": "...", "tags": ["..."], "cover": "covers/x.jpg", "added": "ISO" } } }
// Le titre vient de meta.json, sinon du tag ID3 (TIT2), sinon du nom de fichier.
import { readdir, stat, open, writeFile, readFile } from "node:fs/promises";
import { join, extname, basename } from "node:path";

const ROOT = process.argv[2] || ".";
const AUDIO_DIR = join(ROOT, "audio");
const AUDIO_EXT = new Set([".mp3", ".m4a", ".aac", ".ogg", ".opus", ".wav", ".flac"]);
const COVER_NAMES = ["cover.jpg", "cover.jpeg", "cover.png", "cover.webp", "folder.jpg"];

const collator = new Intl.Collator("fr", { numeric: true, sensitivity: "base" });
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

function cleanTitle(file) {
  return basename(file, extname(file)).replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
}

// Lecture minimale d'un tag ID3v2 pour récupérer le titre (TIT2).
async function readId3Title(path) {
  let fh;
  try {
    fh = await open(path, "r");
    const head = Buffer.alloc(10);
    await fh.read(head, 0, 10, 0);
    if (head.toString("latin1", 0, 3) !== "ID3") return null;
    const ver = head[3];
    const size = (head[6] << 21) | (head[7] << 14) | (head[8] << 7) | head[9];
    const tag = Buffer.alloc(Math.min(size, 512 * 1024));
    await fh.read(tag, 0, tag.length, 10);
    let i = 0;
    while (i + 10 < tag.length) {
      const id = tag.toString("latin1", i, i + 4);
      if (!/^[A-Z0-9]{4}$/.test(id)) break;
      const fsize = ver === 4
        ? (tag[i + 4] << 21) | (tag[i + 5] << 14) | (tag[i + 6] << 7) | tag[i + 7]
        : tag.readUInt32BE(i + 4);
      if (id === "TIT2" && fsize > 1) {
        const data = tag.subarray(i + 10, i + 10 + fsize);
        const enc = data[0];
        let text;
        if (enc === 0) text = data.toString("latin1", 1);
        else if (enc === 3) text = data.toString("utf8", 1);
        else {
          let body = data.subarray(1);
          let le = true;
          if (body[0] === 0xfe && body[1] === 0xff) { le = false; body = body.subarray(2); }
          else if (body[0] === 0xff && body[1] === 0xfe) body = body.subarray(2);
          if (!le) { const b = Buffer.from(body); b.swap16(); body = b; }
          text = body.toString("utf16le");
        }
        text = text.replace(/\0/g, "").trim();
        return text || null;
      }
      i += 10 + fsize;
    }
  } catch { /* ignore */ } finally { await fh?.close(); }
  return null;
}

async function main() {
  const shows = [];
  let entries = [];
  try { entries = await readdir(AUDIO_DIR, { withFileTypes: true }); } catch { /* pas de dossier */ }

  // Fichiers posés directement dans audio/ → podcast "Divers"
  const groups = new Map();
  for (const e of entries) {
    if (e.isDirectory()) groups.set(e.name, join(AUDIO_DIR, e.name));
  }
  if (entries.some((e) => e.isFile() && AUDIO_EXT.has(extname(e.name).toLowerCase()))) {
    groups.set("", AUDIO_DIR);
  }

  for (const [name, dir] of groups) {
    const files = (await readdir(dir, { withFileTypes: true })).filter((f) => f.isFile());
    const rel = name ? `audio/${name}` : "audio";
    let meta = {};
    try { meta = JSON.parse(await readFile(join(dir, "meta.json"), "utf8")); } catch { /* pas de meta.json */ }
    const epMeta = meta.episodes || {};
    const coverFile = files.find((f) => COVER_NAMES.includes(f.name.toLowerCase()));
    const audio = files
      .filter((f) => AUDIO_EXT.has(extname(f.name).toLowerCase()))
      .sort((a, b) => collator.compare(a.name, b.name));
    if (!audio.length) continue;
    const episodes = [];
    for (const f of audio) {
      const full = join(dir, f.name);
      const st = await stat(full);
      const m = epMeta[f.name] || {};
      const title = m.title || (await readId3Title(full)) || cleanTitle(f.name);
      const ep = {
        id: `${rel}/${f.name}`,
        file: f.name,
        title,
        url: encodePath(`${rel}/${f.name}`),
        size: st.size,
      };
      if (Array.isArray(m.tags) && m.tags.length) ep.tags = m.tags.map(String);
      if (m.cover) ep.cover = encodePath(`${rel}/${m.cover}`);
      if (m.added) ep.added = m.added;
      // Crédits (musique sous licence libre)
      for (const k of ["artist", "license", "licenseUrl", "source"]) {
        const v = m[k] || meta[k];
        if (v) ep[k] = String(v);
      }
      episodes.push(ep);
    }
    shows.push({
      id: rel,
      folder: name,
      title: name || "Divers",
      cover: coverFile ? encodePath(`${rel}/${coverFile.name}`) : null,
      episodes,
    });
  }
  shows.sort((a, b) => collator.compare(a.title, b.title));
  const out = { generatedAt: new Date().toISOString(), shows };
  await writeFile(join(ROOT, "library.json"), JSON.stringify(out, null, 2) + "\n");
  const n = shows.reduce((s, x) => s + x.episodes.length, 0);
  console.log(`library.json : ${shows.length} podcast(s), ${n} épisode(s)`);
}

main().catch((e) => { console.error(e); process.exit(1); });

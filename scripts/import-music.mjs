#!/usr/bin/env node
// Importe de la musique libre de droits depuis Internet Archive (collection « netlabels »).
// Ne garde que les albums sous licence Creative Commons ou dans le domaine public,
// et enregistre l'artiste, la licence et la source de chaque morceau dans meta.json.
//
// Usage : node scripts/import-music.mjs <racine du site> [budget en Mo]
import { mkdir, writeFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";

const ROOT = process.argv[2] || ".";
const BUDGET = (Number(process.argv[3]) || 350) * 1e6; // taille totale visée
const MAX_FILE = 12e6;        // un morceau max 12 Mo (évite les longs mixes)
const MAX_TRACKS = 8;         // morceaux max par album, pour varier les artistes
const MAX_ALBUMS = 40;
const UA = { "User-Agent": "mes-podcasts-import/1.0" };

const safe = (s) => String(s || "").replace(/[\\/:*?"<>|#%\u0000-\u001f]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 80);
const first = (v) => (Array.isArray(v) ? v[0] : v);

function licenseLabel(url) {
  if (!url) return null;
  const u = url.toLowerCase();
  if (u.includes("publicdomain/zero")) return "CC0 (domaine public)";
  if (u.includes("publicdomain")) return "Domaine public";
  const m = u.match(/creativecommons\.org\/licenses\/([a-z-]+)\/([\d.]+)/);
  if (!m) return null;
  return `CC ${m[1].toUpperCase()} ${m[2]}`;
}

async function json(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: UA });
      if (r.ok) return r.json();
    } catch { /* on réessaie */ }
    await new Promise((res) => setTimeout(res, 2000 * (i + 1)));
  }
  throw new Error(`Échec : ${url}`);
}
async function download(url, dest) {
  const r = await fetch(url, { headers: UA, redirect: "follow" });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  const buf = Buffer.from(await r.arrayBuffer());
  await writeFile(dest, buf);
  return buf.length;
}

async function folderSize(dir) {
  let total = 0;
  try {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      const p = join(dir, e.name);
      total += e.isDirectory() ? await folderSize(p) : (await stat(p)).size;
    }
  } catch { /* dossier absent */ }
  return total;
}

async function main() {
  const audioDir = join(ROOT, "audio");
  const existing = new Set();
  try { for (const e of await readdir(audioDir)) existing.add(e); } catch { /* rien */ }
  let used = 0;
  for (const name of existing) if (name.startsWith("Musique")) used += await folderSize(join(audioDir, name));
  console.log(`Musique déjà présente : ${(used / 1e6).toFixed(0)} Mo, budget ${(BUDGET / 1e6).toFixed(0)} Mo`);

  const search = async (q) => {
    const params = new URLSearchParams({ q, rows: "150", output: "json" });
    for (const f of ["identifier", "title", "creator", "licenseurl", "downloads"]) params.append("fl[]", f);
    params.append("sort[]", "downloads desc");
    const res = await json(`https://archive.org/advancedsearch.php?${params}`);
    return res.response?.docs || [];
  };
  let docs = await search("collection:(netlabels) AND mediatype:(audio) AND (licenseurl:*creativecommons.org* OR licenseurl:*publicdomain*)");
  // La licence est de toute façon revérifiée album par album.
  if (!docs.length) docs = await search("collection:(netlabels) AND mediatype:(audio)");
  console.log(`${docs.length} albums candidats`);

  const credits = [];
  let albums = 0;
  for (const d of docs) {
    if (used >= BUDGET || albums >= MAX_ALBUMS) break;
    const id = d.identifier;
    try {
      const meta = await json(`https://archive.org/metadata/${encodeURIComponent(id)}`);
      const m = meta.metadata || {};
      const licenseUrl = first(m.licenseurl) || first(d.licenseurl);
      const license = licenseLabel(licenseUrl);
      if (!license) { console.log(`- ${id} : licence non reconnue, ignoré`); continue; }
      const album = safe(first(m.title) || id);
      // Musique uniquement : on écarte lectures, livres audio, émissions parlées
      const NOT_MUSIC = /reading|audiobook|livre audio|podcast|interview|lecture|speech|spoken|poetry|radio show/i;
      if (NOT_MUSIC.test(`${album} ${first(m.subject) || ""} ${first(m.description) || ""}`.slice(0, 2000))) { console.log(`- ${id} : pas de la musique, ignoré`); continue; }
      const artist = safe(first(m.creator) || first(d.creator) || "Artiste inconnu");
      const folder = safe(`Musique - ${album}`);
      if (existing.has(folder)) continue;

      const files = (meta.files || [])
        .filter((f) => /\.mp3$/i.test(f.name) && !f.name.includes("/") && Number(f.size) > 0 && Number(f.size) <= MAX_FILE)
        .filter((f, _, all) => {
          // garder l'original s'il est en MP3, sinon la version VBR dérivée
          const originals = all.filter((x) => x.source === "original");
          return originals.length ? f.source === "original" : true;
        })
        .sort((a, b) => (Number(a.track) || 0) - (Number(b.track) || 0) || a.name.localeCompare(b.name))
        .slice(0, MAX_TRACKS);
      if (!files.length) continue;
      const albumSize = files.reduce((t, f) => t + Number(f.size), 0);
      if (used + albumSize > BUDGET) continue;

      const dir = join(audioDir, folder);
      await mkdir(dir, { recursive: true });
      const source = `https://archive.org/details/${id}`;
      const metaOut = { source, artist, license, licenseUrl, episodes: {} };
      for (const f of files) {
        const name = safe(f.name);
        used += await download(`https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(f.name)}`, join(dir, name));
        metaOut.episodes[name] = {
          title: safe(f.title) || name.replace(/\.mp3$/i, ""),
          tags: ["Musique"],
          artist: safe(f.creator || f.artist) || artist,
          license, licenseUrl, source,
        };
      }
      // Pochette de l'album si disponible
      const img = (meta.files || []).find((f) => /\.(jpe?g|png)$/i.test(f.name) && !f.name.includes("/") && Number(f.size) < 3e6 && /cover|front|folder/i.test(f.name))
        || (meta.files || []).find((f) => /\.(jpe?g)$/i.test(f.name) && !f.name.includes("/") && Number(f.size) < 3e6 && !/thumb/i.test(f.name));
      if (img) {
        try { used += await download(`https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(img.name)}`, join(dir, "cover.jpg")); } catch { /* sans pochette */ }
      }
      await writeFile(join(dir, "meta.json"), JSON.stringify(metaOut, null, 2) + "\n");
      credits.push(`- **${album}** : ${artist} · ${license} (${licenseUrl}) · ${source}`);
      albums++;
      console.log(`+ ${folder} : ${files.length} morceaux, ${license} (${(used / 1e6).toFixed(0)} Mo)`);
    } catch (e) {
      console.log(`- ${id} : ${e.message}`);
    }
  }

  if (credits.length) {
    const path = join(ROOT, "CREDITS-MUSIQUE.md");
    let old = "";
    try { old = (await import("node:fs")).readFileSync(path, "utf8"); } catch { old = "# Crédits musique\n\nMorceaux sous licence Creative Commons ou domaine public, issus d'Internet Archive (collection Netlabels).\n\n"; }
    await writeFile(path, old + credits.join("\n") + "\n");
  }
  console.log(`Terminé : ${albums} album(s) ajouté(s), ${(used / 1e6).toFixed(0)} Mo de musique au total.`);
}

main().catch((e) => { console.error(e); process.exit(1); });

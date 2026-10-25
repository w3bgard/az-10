#!/usr/bin/env node
/**
 * Fetch SoundCloud oEmbed + page snippet for Dorcci tracks.
 */
import { writeFileSync } from 'fs';

const SLUGS = [
  'wind', 'edgebar', 'hghb', 'last-chance', 'moft-freestyle', 'kalafegi-2',
  'boy', 'young-morvarid', 'addi', 'divoone', 'too-late', 'red', 'bad-mast',
  'bad-freestyle', 'yellow', 'be-koja-residi', 'gonah', 'kxsnne', 'h2co3',
  'million', 'behesht', 'enb', 'surprise', 'ghatleamd', 'nii', 'soot', 'byg',
  'damn-things', 'eshgh', 'insincere', 'legendary', 'crazy', 'tariktarin',
  'omran', 'dont', 'riri', 'memphis', 'painful-love', 'pile', 'typ',
  'kalafegi', 'dorcci-misoozam', 'sunrise',
];

function msToDuration(ms) {
  const totalSec = Math.round(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parseDescription(desc) {
  const fanlink =
    desc.match(/https?:\/\/(?:fanlink\.tv|stream\.fanlink\.tv|album\.fanlink\.tv|streamlink\.to)[^\s)]+/i)?.[0] ||
    desc.match(/https?:\/\/fanlink\.tv[^\s)]+/i)?.[0];
  const youtube =
    desc.match(/https?:\/\/(?:www\.)?youtu\.be\/[A-Za-z0-9_-]+/i)?.[0] ||
    desc.match(/https?:\/\/(?:www\.)?youtube\.com\/watch\?v=[^\s&]+/i)?.[0];
  const label = desc.includes('Love6boyz') ? 'Love6boyz Recordings' : 'Independent';
  const credits = { music: {}, artwork: {}, video: {} };
  const ep = desc.match(/Executive Producer:\s*([^\n]+)/i);
  if (ep) credits.music.executiveProducer = ep[1].trim();
  const mp = desc.match(/Music Producer:\s*([^\n]+)/i);
  if (mp) credits.music.musicProducer = mp[1].trim();
  const bp = desc.match(/Beat Producer(?:s)?:\s*([^\n]+)/i);
  if (bp) {
    const names = bp[1].split(/,\s*/).map((s) => s.trim()).filter(Boolean);
    credits.music.beatProducers = names.length > 1 ? names : undefined;
    if (names.length === 1) credits.music.beatProducer = names[0];
  }
  const se = desc.match(/Sound Engineer(?:ing)?:\s*([^\n]+)/i);
  if (se) credits.music.soundEngineer = se[1].trim();
  const pm = desc.match(/Project Manager:\s*([^\n]+)/i);
  if (pm) credits.music.projectManager = pm[1].trim();
  const ad = desc.match(/Art(?:work| Designer):\s*([^\n]+)/i);
  if (ad) credits.artwork.albumArtDesigner = ad[1].trim();
  const dir = desc.match(/(?:Video )?Director:\s*([^\n]+)/i);
  if (dir) credits.video.director = dir[1].trim();
  return { fanlink, youtube, label, credits };
}

async function fetchTrack(slug) {
  const pageUrl = `https://soundcloud.com/dorcci/${slug}`;
  const oembedUrl = `https://soundcloud.com/oembed?url=${encodeURIComponent(pageUrl)}&format=json`;
  const [oRes, pRes] = await Promise.all([
    fetch(oembedUrl),
    fetch(pageUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }),
  ]);
  if (!oRes.ok) throw new Error(`oembed ${slug}: ${oRes.status}`);
  const o = await oRes.json();
  const html = await pRes.text();
  const durationMatch = html.match(/"duration":(\d+)/);
  const createdMatch = html.match(/created_at":"([^"]+)"/);
  const titleFromOembed = (o.title || '').replace(/\s+by\s+Dorcci$/i, '').trim();
  const { fanlink, youtube, label, credits } = parseDescription(o.description || '');
  const thumb = (o.thumbnail_url || '').replace('-t500x500', '-t1080x1080');
  return {
    slug,
    title: titleFromOembed,
    soundcloud: pageUrl,
    releaseDate: createdMatch ? createdMatch[1].slice(0, 10) : null,
    duration: durationMatch ? msToDuration(Number(durationMatch[1])) : '0:00',
    thumbnail: thumb,
    fanlink,
    youtube,
    label,
    credits,
    description: o.description,
  };
}

const results = [];
for (const slug of SLUGS) {
  try {
    const t = await fetchTrack(slug);
    results.push(t);
    console.log('OK', slug, t.title, t.releaseDate, t.duration);
  } catch (e) {
    console.error('FAIL', slug, e.message);
    results.push({ slug, error: String(e) });
  }
  await new Promise((r) => setTimeout(r, 300));
}

writeFileSync(
  new URL('../data/dorcci-scrape.json', import.meta.url),
  JSON.stringify(results, null, 2)
);

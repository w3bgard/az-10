#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, 'data/tracks.json'), 'utf8'));
const scrape = JSON.parse(readFileSync(join(root, 'data/dorcci-scrape.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(root, 'data/dorcci-cover-manifest.json'), 'utf8'));

const bySlug = Object.fromEntries(scrape.map((t) => [t.slug, t]));

const YML_SLUG_BY_ID = {
  'gonah-dorcci-20250221': 'gonah',
  'be-koja-residi-dorcci-20250221': 'be-koja-residi',
  'h2co3-dorcci-20241029': 'h2co3',
  'yellow-dorcci-20250221': 'yellow',
  'bad-freestyle-dorcci-20250221': 'bad-freestyle',
  'bad-mast-dorcci-20250221': 'bad-mast',
  'red-dorcci-20250221': 'red',
  'too-late-dorcci-20250221': 'too-late',
  'divoone-dorcci-20250221': 'divoone',
  'addi-dorcci-20250221': 'addi',
  'young-morvarid-title-track-dorcci-20250221': 'young-morvarid',
  'boy-dorcci-20250221': 'boy',
};

const NEW_SLUGS_TOP = ['wind', 'edgebar', 'hghb', 'last-chance', 'moft-freestyle'];
const NEW_SLUGS_LEGACY = [
  'million', 'behesht', 'enb', 'surprise', 'ghatleamd', 'nii', 'soot', 'byg',
  'damn-things', 'eshgh', 'insincere', 'legendary', 'crazy', 'tariktarin', 'omran',
  'dont', 'riri', 'memphis', 'painful-love', 'pile', 'typ', 'kalafegi',
  'dorcci-misoozam', 'sunrise',
];

function makeId(title, releaseDate) {
  const slug = title
    .toLowerCase()
    .replace(/\[unreleased\]/gi, '')
    .replace(/\([^)]*\)/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${slug}-dorcci-${releaseDate.replace(/-/g, '')}`;
}

function pruneCredits(credits) {
  const out = {};
  for (const [section, obj] of Object.entries(credits)) {
    const cleaned = {};
    for (const [k, v] of Object.entries(obj || {})) {
      if (v !== undefined && v !== null && v !== '') cleaned[k] = v;
    }
    if (Object.keys(cleaned).length) out[section] = cleaned;
  }
  return out;
}

function applyScrapeToTrack(track, slug, extra = {}) {
  const t = bySlug[slug];
  if (!t) return;
  track.basicInfo.title = t.title;
  if (t.releaseDate) track.basicInfo.releaseDate = t.releaseDate;
  if (t.label) track.basicInfo.label = t.label;
  track.streamingLinks = track.streamingLinks || {};
  track.streamingLinks.soundcloud = t.soundcloud;
  if (t.fanlink) track.streamingLinks.fanlink = t.fanlink;
  if (t.youtube) {
    track.streamingLinks.youtube = t.youtube;
    track.media.hasVideo = true;
    track.media.videoUrl = t.youtube;
  }
  const merged = pruneCredits({
    music: { ...(track.productionCredits?.music || {}), ...(t.credits?.music || {}) },
    artwork: { ...(track.productionCredits?.artwork || {}), ...(t.credits?.artwork || {}) },
    video: { ...(track.productionCredits?.video || {}), ...(t.credits?.video || {}) },
  });
  track.productionCredits = { ...track.productionCredits, ...merged };
  if (manifest[slug]) track.media.coverArt = manifest[slug];
  track.metadata.duration = t.duration;
  Object.assign(track.metadata, extra.metadataExtra || {});
}

function buildSingleFromScrape(slug, extra = {}) {
  const t = bySlug[slug];
  const streamingLinks = { soundcloud: t.soundcloud };
  if (t.fanlink) streamingLinks.fanlink = t.fanlink;
  if (t.youtube) streamingLinks.youtube = t.youtube;
  const media = {
    coverArt: manifest[slug],
    hasVideo: !!t.youtube,
  };
  if (t.youtube) media.videoUrl = t.youtube;
  return {
    id: makeId(t.title, t.releaseDate),
    basicInfo: {
      title: t.title,
      artist: 'Dorcci',
      trackType: 'Single',
      releaseDate: t.releaseDate,
      label: t.label,
      category: 'persian-hiphop',
      ...(extra.albumTitle ? { albumTitle: extra.albumTitle } : {}),
    },
    stats: { communityRating: 0, numberOfVotes: 0 },
    productionCredits: pruneCredits({
      music: t.credits?.music || {},
      artwork: t.credits?.artwork || {},
      video: t.credits?.video || {},
    }),
    streamingLinks,
    media,
    metadata: {
      explicit: false,
      duration: t.duration,
      ...(extra.metadataExtra || {}),
    },
  };
}

for (const track of data.tracks) {
  if (track.id === 'kalafegi-2-dorcci-20250101') {
    applyScrapeToTrack(track, 'kalafegi-2');
  }
  if (track.id === 'kxsnne-dorcci-20241015') {
    applyScrapeToTrack(track, 'kxsnne');
    track.streamingLinks.fanlink = bySlug.kxsnne.fanlink || 'https://fanlink.tv/KXSNNE';
    delete track.streamingLinks.spotify;
  }
  if (track.id === 'young-morvarid-album-dorcci-20250221') {
    track.streamingLinks.soundcloud = 'https://soundcloud.com/dorcci/sets/young-morvarid';
    const list = track.metadata.trackList || [];
    for (const item of list) {
      const slugEntry = Object.entries(bySlug).find(([, v]) => v.title === item.title);
      if (slugEntry) item.duration = bySlug[slugEntry[0]].duration;
    }
  }
  if (YML_SLUG_BY_ID[track.id]) {
    applyScrapeToTrack(track, YML_SLUG_BY_ID[track.id], {
      metadataExtra: track.metadata.albumTrackNumber ? {} : {},
    });
    if (track.id === 'h2co3-dorcci-20241029') {
      track.basicInfo.releaseDate = '2024-10-28';
    }
  }
  if (track.id === 'morvarid-dorcci-20240928') {
    const sc = track.streamingLinks.soundcloud;
    if (sc) track.streamingLinks.soundcloud = sc.split('?')[0];
    delete track.streamingLinks.spotify;
    delete track.streamingLinks.appleMusic;
  }
}

const existingIds = new Set(data.tracks.map((t) => t.id));

const topNew = NEW_SLUGS_TOP.map((slug) => buildSingleFromScrape(slug)).filter((t) => !existingIds.has(t.id));
const legacyNew = NEW_SLUGS_LEGACY.map((slug) => buildSingleFromScrape(slug)).filter((t) => !existingIds.has(t.id));

const kalIdx = data.tracks.findIndex((t) => t.id === 'kalafegi-2-dorcci-20250101');
if (kalIdx >= 0) data.tracks.splice(kalIdx, 0, ...topNew);
else data.tracks.unshift(...topNew);

const kxIdx = data.tracks.findIndex((t) => t.id === 'kxsnne-dorcci-20241015');
if (kxIdx >= 0) data.tracks.splice(kxIdx, 0, ...legacyNew);
else data.tracks.push(...legacyNew);

writeFileSync(join(root, 'data/tracks.json'), JSON.stringify(data, null, 2) + '\n');
console.log('Added', topNew.length + legacyNew.length, 'tracks');
console.log('Total tracks', data.tracks.length);

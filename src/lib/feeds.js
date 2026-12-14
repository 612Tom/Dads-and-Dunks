// Reads the podcast RSS feed and the YouTube channel feed every time the site
// is built, and turns them into a simple list of episodes.
// You should never need to edit this file.

import { XMLParser } from 'fast-xml-parser';
import site from '../data/site.json';

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '' });

const asText = (v) => (v == null ? '' : typeof v === 'object' ? String(v['#text'] ?? '') : String(v));
const asList = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', hellip: '…' };
function decode(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => NAMED[n.toLowerCase()] ?? m);
}

function htmlToText(html) {
  return decode(
    html
      .replace(/<\/(p|li|h\d)>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<[^>]+>/g, '')
  ).replace(/[ \t]+/g, ' ').trim();
}

// The summary is the opening of your own show notes: the first paragraph,
// cut to about 2-3 sentences.
function summarize(html) {
  const firstPara = htmlToText(html).split(/\n+/).find((p) => p.trim().length > 0) ?? '';
  const sentences = firstPara.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [firstPara];
  let out = '';
  for (const s of sentences) {
    if (out && (out.length + s.length > 320 || out.split(/[.!?]\s/).length >= 3)) break;
    out += s;
  }
  return out.trim();
}

function minutes(duration) {
  const d = asText(duration);
  if (!d) return '';
  const parts = d.split(':').map(Number);
  const secs = parts.length === 1 ? parts[0] : parts.reduce((t, n) => t * 60 + n, 0);
  return `${Math.round(secs / 60)} min`;
}

const normalize = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '');

function slugify(t) {
  return t
    .toLowerCase()
    .replace(/^minnesota timberwolves:\s*/, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 70)
    .replace(/-$/, '');
}

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url} (status ${res.status})`);
  return res.text();
}

async function getYouTubeVideos() {
  try {
    const xml = await fetchText(`https://www.youtube.com/feeds/videos.xml?channel_id=${site.youtubeChannelId}`);
    const feed = parser.parse(xml).feed;
    return asList(feed.entry).map((e) => ({
      id: asText(e['yt:videoId']),
      title: asText(e.title),
      isShort: asList(e.link).some((l) => String(l.href ?? '').includes('/shorts/')),
    }));
  } catch (err) {
    // If YouTube is down, the site still builds using audio players.
    console.warn('YouTube feed unavailable:', err.message);
    return [];
  }
}

let cached;

/** Every episode, newest first. */
export async function getEpisodes() {
  if (cached) return cached;
  const [rss, videos] = await Promise.all([fetchText(site.rssFeed), getYouTubeVideos()]);
  const channel = parser.parse(rss).rss.channel;
  const fullVideos = videos.filter((v) => !v.isShort);

  const episodes = asList(channel.item).map((item) => {
    const title = decode(asText(item.title)).trim();
    const notesHtml = asText(item['content:encoded']) || asText(item.description);
    const key = normalize(title);
    const video = fullVideos.find((v) => {
      const vk = normalize(v.title);
      return vk === key || vk.includes(key) || key.includes(vk);
    });
    const date = new Date(asText(item.pubDate));
    return {
      title,
      shortTitle: title.replace(/^Minnesota Timberwolves:\s*/i, ''),
      slug: slugify(title),
      date,
      dateLabel: date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' }),
      length: minutes(item['itunes:duration']),
      audioUrl: item.enclosure?.url ?? '',
      summary: summarize(notesHtml),
      notesHtml,
      youtubeId: video?.id ?? null,
    };
  });

  episodes.sort((a, b) => b.date - a.date);
  cached = episodes;
  return episodes;
}

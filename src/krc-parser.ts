import { inflateSync } from 'zlib';

const KRC_KEY = [64, 71, 97, 119, 94, 50, 116, 71, 81, 54, 49, 45, 206, 210, 110, 105];

export interface KrcWord {
  offset: number;
  duration: number;
  type: number;
  word: string;
}

export interface KrcLine {
  startTime: number;
  duration: number;
  words: KrcWord[];
}

export interface KrcData {
  tags: Record<string, string>;
  lines: KrcLine[];
}

function msToLrc(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  const c = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
  return `${m}:${s}.${c}`;
}

export function decryptKrc(data: Buffer): string {
  if (data.length <= 4) {
    throw new Error('Invalid KRC data: too short');
  }

  const xored = Buffer.alloc(data.length - 4);
  for (let i = 4; i < data.length; i++) {
    xored[i - 4] = data[i] ^ KRC_KEY[(i - 4) % 16];
  }

  const raw = inflateSync(xored);
  return raw.toString('utf-8').slice(1);
}

export function parseKrc(text: string): KrcData {
  const tags: Record<string, string> = {};
  const lines: KrcLine[] = [];

  for (const rawLine of text.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;

    const tagMatch = line.match(/^\[(.+?):(.+?)\]$/);
    if (tagMatch) {
      tags[tagMatch[1]] = tagMatch[2];
      continue;
    }

    const lyricMatch = line.match(/^\[(\d+),(\d+)\]/);
    if (lyricMatch) {
      const startTime = parseInt(lyricMatch[1], 10);
      const duration = parseInt(lyricMatch[2], 10);
      const words: KrcWord[] = [];
      const re = /<(\d+),(\d+),(\d+)>([^<]*)/g;
      let m: RegExpExecArray | null;

      while ((m = re.exec(line)) !== null) {
        words.push({
          offset: parseInt(m[1], 10),
          duration: parseInt(m[2], 10),
          type: parseInt(m[3], 10),
          word: m[4],
        });
      }

      lines.push({ startTime, duration, words });
    }
  }

  return { tags, lines };
}

export function krcToLrc(data: KrcData): string {
  const out: string[] = [];
  const { ti, ar, al, by, offset } = data.tags;

  if (ti) out.push(`[ti:${ti}]`);
  if (ar) out.push(`[ar:${ar}]`);
  if (al) out.push(`[al:${al}]`);
  if (by) out.push(`[by:${by}]`);
  if (offset) out.push(`[offset:${offset}]`);
  if (out.length) out.push('');

  for (const line of data.lines) {
    const text = line.words.map(w => w.word).join('').replace(/\s+$/, '');
    if (text) {
      out.push(`[${msToLrc(line.startTime)}]${text}`);
    }
  }

  out.push('');
  return out.join('\n');
}

export function convertKrcToLrc(data: Buffer): string {
  return krcToLrc(parseKrc(decryptKrc(data)));
}

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { decryptKrc, parseKrc, krcToLrc, convertKrcToLrc } from '../src/krc-parser';

const fixtures = [
  { file: 'test/iwill.krc', title: 'i will', artist: 'bianca ryan' },
  { file: 'test/Real-love.krc', title: 'Real Love', artist: 'the beatles' },
  { file: 'test/Lucy-In-The-Sky-With-Diamonds.krc', title: 'Lucy In The Sky With Diamonds', artist: 'the beatles' },
];

describe('decryptKrc', () => {
  for (const { file, title, artist } of fixtures) {
    it(`decrypts ${file}`, () => {
      const data = readFileSync(file);
      const text = decryptKrc(data);
      expect(text).toContain(`[ti:${title}]`);
      expect(text).toContain(`[ar:${artist}]`);
    });
  }

  it('throws on data shorter than 4 bytes', () => {
    expect(() => decryptKrc(Buffer.from([0, 0, 0]))).toThrow('too short');
  });
});

describe('parseKrc', () => {
  it('extracts tags', () => {
    const krc = readFileSync('test/iwill.krc');
    const parsed = parseKrc(decryptKrc(krc));
    expect(parsed.tags.ti).toBe('i will');
    expect(parsed.tags.ar).toBe('bianca ryan');
    expect(parsed.tags.by).toBe('GucciK');
  });

  it('extracts lyric lines', () => {
    const krc = readFileSync('test/Real-love.krc');
    const parsed = parseKrc(decryptKrc(krc));
    expect(parsed.lines.length).toBeGreaterThan(0);
    expect(parsed.lines[0].startTime).toBe(12014);
    expect(parsed.lines[0].words[0].word).toBe('All ');
  });

  it('extracts word-level timing', () => {
    const krc = readFileSync('test/Real-love.krc');
    const parsed = parseKrc(decryptKrc(krc));
    const firstLine = parsed.lines[0];
    expect(firstLine.words.length).toBeGreaterThanOrEqual(5);
    expect(firstLine.words[0].offset).toBe(0);
    expect(firstLine.words[0].duration).toBe(350);
    expect(firstLine.words[0].type).toBe(0);
  });
});

describe('krcToLrc', () => {
  it('includes metadata tags', () => {
    const data = readFileSync('test/iwill.krc');
    const parsed = parseKrc(decryptKrc(data));
    const lrc = krcToLrc(parsed);
    expect(lrc).toContain('[ti:i will]');
    expect(lrc).toContain('[ar:bianca ryan]');
  });

  it('formats timestamps correctly', () => {
    const data = readFileSync('test/Real-love.krc');
    const parsed = parseKrc(decryptKrc(data));
    const lrc = krcToLrc(parsed);
    // First lyric line: startTime=12014ms -> [00:12.01]
    expect(lrc).toContain('[00:12.01]');
    // Second line: startTime=17367ms -> [00:17.36]
    expect(lrc).toContain('[00:17.36]');
  });

  it('ends with newline', () => {
    const data = readFileSync('test/iwill.krc');
    const parsed = parseKrc(decryptKrc(data));
    const lrc = krcToLrc(parsed);
    expect(lrc.endsWith('\n')).toBe(true);
  });
});

describe('convertKrcToLrc (integration)', () => {
  for (const { file, title, artist } of fixtures) {
    it(`converts ${file} to LRC`, () => {
      const data = readFileSync(file);
      const lrc = convertKrcToLrc(data);
      expect(lrc).toContain(`[ti:${title}]`);
      expect(lrc).toContain(`[ar:${artist}]`);
      expect(lrc).toMatch(/\[\d{2}:\d{2}\.\d{2}\]/);
    });
  }
});

import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { convertKrcToLrc } from '../src/krc-parser.js';

const testDir = 'test';
let passed = 0;
let failed = 0;

for (const file of readdirSync(testDir)) {
  if (!file.endsWith('.krc')) continue;
  try {
    const data = readFileSync(join(testDir, file));
    const lrc = convertKrcToLrc(data);
    if (lrc.length < 50) throw new Error('Output too short');
    if (!lrc.includes('[ti:')) throw new Error('Missing [ti:] tag');
    if (!lrc.match(/\[\d{2}:\d{2}\.\d{2}\]/)) throw new Error('No timestamp found');
    console.log(`  ✓ ${file} (${lrc.split('\n').filter(l => l.startsWith('[') && l.match(/\[\d{2}:\d{2}\.\d{2}\]/)).length} lyric lines)`);
    passed++;
  } catch (e: any) {
    console.log(`  ✗ ${file}: ${e.message}`);
    failed++;
  }
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed > 0 ? 1 : 0);

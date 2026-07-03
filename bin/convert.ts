import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, basename, extname } from 'path';
import { convertKrcToLrc } from '../src/krc-parser.js';

const [,, krcFile, outDir] = process.argv;

if (!krcFile || !outDir) {
  console.log(`Usage: npx tsx bin/convert.ts <krc-file> <output-dir>

Examples:
  npx tsx bin/convert.ts test/iwill.krc ./lrc-output
  npx tsx bin/convert.ts "D:/music/song.krc" ./lrc
`);
  process.exit(1);
}

if (!existsSync(krcFile)) {
  console.error(`Error: file not found - ${krcFile}`);
  process.exit(1);
}

if (!existsSync(outDir)) {
  mkdirSync(outDir, { recursive: true });
}

const name = basename(krcFile, extname(krcFile)) + '.lrc';
const outFile = join(outDir, name);

const data = readFileSync(krcFile);
const lrc = convertKrcToLrc(data);
writeFileSync(outFile, lrc, 'utf-8');

console.log(`ok ${outFile}`);

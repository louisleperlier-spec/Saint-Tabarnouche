import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, existsSync } from 'node:fs';
const { TOUNES, VOIX } = new Function(readFileSync(new URL('src/tounes.js', import.meta.url), 'utf8') + ';return{TOUNES,VOIX}')();
test('une syllabe par note, et des mesures qui tombent juste', () => { for (const t of TOUNES) { assert.equal(t.nsyl, t.notes.length, `${t.t} : ${t.nsyl} syllabes, ${t.notes.length} notes`); const r = (t.temps - (t.l || 0)) % t.m; assert.ok(r === 0 || Math.abs(r + (t.l || 0) - t.m) < 0.01, `${t.t} : reste ${r}`); } });
test('assez de tounes pour une carte, titres uniques', () => { assert.ok(TOUNES.length >= 19); assert.equal(new Set(TOUNES.map(t => t.t)).size, TOUNES.length); });
test('chaque réplique a son fichier', () => { for (const id of Object.values(VOIX)) assert.ok(existsSync(new URL(`../bingo/voix/${id}.mp3`, import.meta.url)), id); });

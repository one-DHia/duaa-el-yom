import test from 'node:test';
import assert from 'node:assert/strict';
import { removeBismillahPrefix } from '../src/services/quranService.js';

const opening = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
const verse = 'الٓمٓ';

test('Al-Baqara commence par الم sans perdre les signes de récitation', () => {
  for (const prefix of [opening, 'بِّسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ', 'بسم الله الرحمن الرحيم', '﷽']) {
    assert.equal(removeBismillahPrefix(prefix + '  ' + verse, '2'), verse);
  }
});

test('La séparation respecte les exceptions et le texte déjà correct', () => {
  assert.equal(removeBismillahPrefix(opening, 1), opening);
  assert.equal(removeBismillahPrefix('بَرَآءَةٌ', 9), 'بَرَآءَةٌ');
  assert.equal(removeBismillahPrefix(verse, 2), verse);
  const ayah = 'إِنَّهُۥ مِن سُلَيْمَٰنَ وَإِنَّهُۥ ' + opening;
  assert.equal(removeBismillahPrefix(ayah, 27), ayah);
  for (let n = 1; n <= 114; n++) {
    const text = opening + ' ' + verse;
    assert.equal(removeBismillahPrefix(text, n), [1,9].includes(n) ? text : verse);
  }
});

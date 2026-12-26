import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {getStaticCatalog, getDaily8AMDuaaInfo} from '../src/services/duaaService.js';

test('Les trois catalogues du site correspondent à Flutter', {
  skip: !existsSync(new URL('../../assets/data/', import.meta.url)) && 'Projet Flutter absent du dépôt web',
}, () => {
  for (const name of ['duaas_library','prophets_stories','asma_ul_husna']) {
    const read = folder => readFileSync(new URL(folder + '/' + name + '.json', import.meta.url), 'utf8');
    assert.equal(read('../src/catalog'), read('../../assets/data'));
  }
});

test('Les 370 fiches sont accessibles sans doublon d’identifiant', () => {
  const {duaas,azkarSabah,azkarMasaa}=getStaticCatalog();
  const all=[...duaas,...azkarSabah,...azkarMasaa];
  assert.equal(all.length,370);
  assert.equal(new Set(all.map(d=>d.id)).size,370);
  assert.ok(all.every(d=>d.arabic && d.french && d.english && d.category));
});

test('Le changement de jour se fait à 8 h locales, y compris au nouvel an', () => {
  const before=getDaily8AMDuaaInfo(new Date(2027,0,1,7,59,59));
  assert.equal(before.meta.cycleDate,'2026-12-31');
  assert.equal(before.meta.timeRemainingMs,1000);
  const after=getDaily8AMDuaaInfo(new Date(2027,0,1,8));
  assert.equal(after.meta.cycleDate,'2027-01-01');
  assert.ok(!after.data.isSabah && !after.data.isMasaa);
});

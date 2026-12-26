import test from 'node:test';
import assert from 'node:assert/strict';
import {TRANSLATIONS} from '../src/i18n/translations.js';
import deeds from '../src/catalog/deeds.json' with {type:'json'};
import stories from '../src/catalog/prophets_stories.json' with {type:'json'};
import library from '../src/catalog/duaas_library.json' with {type:'json'};

test('Chaque libellé dispose de sa version arabe et garde ses paramètres', () => {
  for (const [key,label] of Object.entries(TRANSLATIONS.fr)) {
    const ar = TRANSLATIONS.ar[key];
    assert.match(ar,/\p{Script=Arabic}/u,key);
    assert.deepEqual(ar.match(/\{\w+\}/g),label.match(/\{\w+\}/g),key);
  }
});

test('Les catégories, les actions et les chapitres sont disponibles en arabe', () => {
  assert.ok(library.every(d => d.categoryAr && d.arabic));
  assert.ok(deeds.every(d => d.titleAr && d.reminderAr));
  assert.ok(stories.every(p => p.nameAr && p.chapters.every(c => c.titleAr && c.bodyAr)));
});

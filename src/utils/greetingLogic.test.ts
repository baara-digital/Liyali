import assert from 'node:assert/strict';
import test from 'node:test';
import { formatSheherazadeOpening, getTimeGreeting } from './greetingLogic.ts';

test('getTimeGreeting returns daytime greeting from 05:00 to 16:59', () => {
  for (const h of [5, 8, 12, 16]) {
    const res = getTimeGreeting(h);
    assert.equal(res.period, 'day');
    assert.equal(res.salutation, 'Bonjour');
    assert.equal(res.intro, "Bienvenue sous le soleil d'Orient");
  }
});

test('getTimeGreeting returns evening greeting from 17:00 to 20:59', () => {
  for (const h of [17, 19, 20]) {
    const res = getTimeGreeting(h);
    assert.equal(res.period, 'evening');
    assert.equal(res.salutation, 'Bonsoir');
    assert.equal(res.intro, 'Bonsoir');
  }
});

test('getTimeGreeting returns night greeting from 21:00 to 04:59', () => {
  for (const h of [21, 23, 0, 2, 4]) {
    const res = getTimeGreeting(h);
    assert.equal(res.period, 'night');
    assert.equal(res.salutation, 'Bonne nuit');
    assert.equal(res.intro, 'Bonne nuit');
  }
});

test('formatSheherazadeOpening personalizes greeting with hero name', () => {
  assert.equal(
    formatSheherazadeOpening(10, 'Amira'),
    "Bienvenue sous le soleil d'Orient ! Bonjour, Amira. Avant d'entrer dans les contes, il te faut les clés qui ouvrent les portes."
  );
  assert.equal(
    formatSheherazadeOpening(18, 'Amira'),
    "Bonsoir, Amira. Avant d'entrer dans les contes, il te faut les clés qui ouvrent les portes."
  );
  assert.equal(
    formatSheherazadeOpening(22, 'Amira'),
    "Bonne nuit, Amira. Avant d'entrer dans les contes, il te faut les clés qui ouvrent les portes."
  );
});

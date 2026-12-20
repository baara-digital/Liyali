import assert from 'node:assert/strict';
import test from 'node:test';
import { withBasePath } from './assetUrl.ts';

test('withBasePath prefixes root-relative public paths with /Liyali/', () => {
  assert.equal(
    withBasePath('/assets/aistudio/acceuil_58072405.mp3', '/Liyali/'),
    '/Liyali/assets/aistudio/acceuil_58072405.mp3'
  );
  assert.equal(
    withBasePath('/assets/aistudio/apprentissage_66ba4bd9.mp3', '/Liyali'),
    '/Liyali/assets/aistudio/apprentissage_66ba4bd9.mp3'
  );
  assert.equal(withBasePath('./manifest.json', '/Liyali/'), '/Liyali/manifest.json');
  assert.equal(withBasePath('pwa-192x192.png', '/Liyali/'), '/Liyali/pwa-192x192.png');
  assert.equal(withBasePath('/icon.svg', '/'), '/icon.svg');
});

test('withBasePath leaves absolute external and inline URLs untouched', () => {
  assert.equal(withBasePath('https://example.com/a.png', '/Liyali/'), 'https://example.com/a.png');
  assert.equal(withBasePath('data:image/png;base64,abc', '/Liyali/'), 'data:image/png;base64,abc');
  assert.equal(withBasePath('blob:https://example.com/123', '/Liyali/'), 'blob:https://example.com/123');
  assert.equal(withBasePath('', '/Liyali/'), '');
});

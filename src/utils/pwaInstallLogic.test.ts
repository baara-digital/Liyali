import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  detectIOSDevice,
  detectStandaloneMode,
  getInstallPlatformMode,
} from './pwaInstallLogic.ts';

test('detectIOSDevice identifies iPhone, iPad, iPod, and iPadOS desktop UA', () => {
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15'),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5),
    true
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0),
    false
  );
  assert.equal(
    detectIOSDevice('Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/120.0.0.0 Mobile'),
    false
  );
});

test('detectStandaloneMode honors display-mode and iOS navigator.standalone', () => {
  assert.equal(detectStandaloneMode(true, false), true);
  assert.equal(detectStandaloneMode(false, true), true);
  assert.equal(detectStandaloneMode(false, false), false);
});

test('getInstallPlatformMode prioritizes installed > prompt > ios > manual', () => {
  assert.equal(
    getInstallPlatformMode({ isInstalled: true, hasDeferredPrompt: true, isIOS: true }),
    'installed'
  );
  assert.equal(
    getInstallPlatformMode({ isInstalled: false, hasDeferredPrompt: true, isIOS: false }),
    'prompt'
  );
  assert.equal(
    getInstallPlatformMode({ isInstalled: false, hasDeferredPrompt: false, isIOS: true }),
    'ios'
  );
  assert.equal(
    getInstallPlatformMode({ isInstalled: false, hasDeferredPrompt: false, isIOS: false }),
    'manual'
  );
});

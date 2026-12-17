import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateTracingMasks } from './tracing';

function createBitmap(w: number, h: number) {
  return new Uint8ClampedArray(w * h);
}

function fillRectAlpha(
  buf: Uint8ClampedArray,
  w: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number
) {
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      buf[y * w + x] = 255;
    }
  }
}

test('empty canvas or tiny single dot never validates', () => {
  const w = 100;
  const h = 100;
  const model = createBitmap(w, h);
  fillRectAlpha(model, w, 45, 20, 55, 80); // alif vertical bar

  const tol = createBitmap(w, h);
  fillRectAlpha(tol, w, 35, 10, 65, 90);

  const ink = createBitmap(w, h);
  fillRectAlpha(ink, w, 48, 48, 50, 50); // tiny 9-pixel dot

  const res = evaluateTracingMasks({
    width: w,
    height: h,
    letter: 'ا',
    modelAlpha: model,
    toleranceAlpha: tol,
    inkAlpha: ink,
    influenceAlpha: ink,
  });

  assert.equal(res.passed, false);
  assert.equal(res.reason, 'empty');
});

test('scribbling outside the tolerance zone fails with outside message', () => {
  const w = 100;
  const h = 100;
  const model = createBitmap(w, h);
  fillRectAlpha(model, w, 45, 20, 55, 80);

  const tol = createBitmap(w, h);
  fillRectAlpha(tol, w, 38, 15, 62, 85);

  const ink = createBitmap(w, h);
  // Cover model plus huge scribble outside
  fillRectAlpha(ink, w, 45, 20, 55, 80);
  fillRectAlpha(ink, w, 5, 5, 30, 95);

  const res = evaluateTracingMasks({
    width: w,
    height: h,
    letter: 'ا',
    modelAlpha: model,
    toleranceAlpha: tol,
    inkAlpha: ink,
    influenceAlpha: ink,
  });

  assert.equal(res.passed, false);
  assert.equal(res.reason, 'outside');
  assert.match(res.feedback, /sort de la lettre/);
});

test('bâ (ب) without bottom dot fails with missing_dot_below', () => {
  const w = 120;
  const h = 120;
  const model = createBitmap(w, h);
  fillRectAlpha(model, w, 25, 45, 95, 60); // boat body
  fillRectAlpha(model, w, 57, 82, 64, 89); // 1 dot below

  const tol = createBitmap(w, h);
  fillRectAlpha(tol, w, 15, 35, 105, 95);

  // Player drew boat body cleanly, forgot the dot below
  const ink = createBitmap(w, h);
  fillRectAlpha(ink, w, 25, 45, 95, 60);

  const res = evaluateTracingMasks({
    width: w,
    height: h,
    letter: 'ب',
    modelAlpha: model,
    toleranceAlpha: tol,
    inkAlpha: ink,
    influenceAlpha: ink,
    dotTouchAlpha: ink,
  });

  assert.equal(res.passed, false);
  assert.equal(res.reason, 'missing_dot_below');
  assert.equal(res.feedback, 'Il manque un point en dessous');
});

test('tâ (ت) with only 1 of 2 top dots fails with missing_dot_above', () => {
  const w = 120;
  const h = 120;
  const model = createBitmap(w, h);
  fillRectAlpha(model, w, 25, 60, 95, 75); // boat body
  fillRectAlpha(model, w, 45, 34, 52, 41); // left top dot
  fillRectAlpha(model, w, 68, 34, 75, 41); // right top dot

  const tol = createBitmap(w, h);
  fillRectAlpha(tol, w, 15, 25, 105, 85);

  const ink = createBitmap(w, h);
  fillRectAlpha(ink, w, 25, 60, 95, 75);
  fillRectAlpha(ink, w, 45, 34, 52, 41); // only 1 dot drawn

  const res = evaluateTracingMasks({
    width: w,
    height: h,
    letter: 'ت',
    modelAlpha: model,
    toleranceAlpha: tol,
    inkAlpha: ink,
    influenceAlpha: ink,
    dotTouchAlpha: ink,
  });

  assert.equal(res.passed, false);
  assert.equal(res.reason, 'missing_dot_above');
  assert.equal(res.feedback, 'Il manque un point au-dessus');
});

test('bâ (ب) with accurate boat and dot validates with Bravo message', () => {
  const w = 120;
  const h = 120;
  const model = createBitmap(w, h);
  fillRectAlpha(model, w, 25, 45, 95, 60);
  fillRectAlpha(model, w, 57, 82, 64, 89);

  const tol = createBitmap(w, h);
  fillRectAlpha(tol, w, 15, 35, 105, 95);

  const ink = createBitmap(w, h);
  fillRectAlpha(ink, w, 25, 45, 95, 60);
  fillRectAlpha(ink, w, 57, 82, 64, 89);

  const res = evaluateTracingMasks({
    width: w,
    height: h,
    letter: 'ب',
    modelAlpha: model,
    toleranceAlpha: tol,
    inkAlpha: ink,
    influenceAlpha: ink,
    dotTouchAlpha: ink,
  });

  assert.equal(res.passed, true);
  assert.equal(res.reason, 'success');
  assert.equal(res.feedback, 'Bravo, beau tracé !');
});

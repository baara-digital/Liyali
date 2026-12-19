export type DotPosition = 'above' | 'below';

export interface LetterDotSpec {
  expectedAbove: number;
  expectedBelow: number;
}

export const LETTER_DOT_SPECS: Record<string, LetterDotSpec> = {
  'ا': { expectedAbove: 0, expectedBelow: 0 },
  'ب': { expectedAbove: 0, expectedBelow: 1 },
  'ت': { expectedAbove: 2, expectedBelow: 0 },
  'ث': { expectedAbove: 3, expectedBelow: 0 },
  'خ': { expectedAbove: 1, expectedBelow: 0 },
  'ذ': { expectedAbove: 1, expectedBelow: 0 },
  'ز': { expectedAbove: 1, expectedBelow: 0 },
  'ش': { expectedAbove: 3, expectedBelow: 0 },
  'ض': { expectedAbove: 1, expectedBelow: 0 },
  'ظ': { expectedAbove: 1, expectedBelow: 0 },
  'غ': { expectedAbove: 1, expectedBelow: 0 },
  'ف': { expectedAbove: 1, expectedBelow: 0 },
  'ق': { expectedAbove: 2, expectedBelow: 0 },
  'ن': { expectedAbove: 1, expectedBelow: 0 },
  'ي': { expectedAbove: 0, expectedBelow: 2 },
};

export interface TracingEvaluationInput {
  width: number;
  height: number;
  letter: string;
  /** Alpha channel (0-255) for fillText model mask */
  modelAlpha: Uint8ClampedArray;
  /** Alpha channel (0-255) for tolerance zone (strokeText lw 36 + fillText) */
  toleranceAlpha: Uint8ClampedArray;
  /** Alpha channel (0-255) for player ink (lineWidth 14) */
  inkAlpha: Uint8ClampedArray;
  /** Alpha channel (0-255) for player influence zone (lineWidth 40, ~20px radius) */
  influenceAlpha: Uint8ClampedArray;
  /** Alpha channel (0-255) for dot touch check (lineWidth 24, ~12px radius) */
  dotTouchAlpha?: Uint8ClampedArray;
}

export interface TracingEvaluationResult {
  passed: boolean;
  coverage: number;
  precision: number;
  reason: 'success' | 'empty' | 'outside' | 'incomplete' | 'missing_dot_above' | 'missing_dot_below';
  feedback: string;
}

const ALPHA_THRESHOLD = 32;
export const MIN_COVERAGE = 0.65;
export const MIN_PRECISION = 0.70;

interface ComponentInfo {
  pixels: number[];
  cx: number;
  cy: number;
  minX: number;
  maxX: number;
}

function findConnectedComponents(
  alpha: Uint8ClampedArray,
  width: number,
  height: number
): ComponentInfo[] {
  const total = width * height;
  const visited = new Uint8Array(total);
  const components: ComponentInfo[] = [];
  const queue = new Int32Array(total);

  for (let idx = 0; idx < total; idx++) {
    if (visited[idx] || alpha[idx] < ALPHA_THRESHOLD) continue;

    let head = 0;
    let tail = 0;
    queue[tail++] = idx;
    visited[idx] = 1;

    const pixels: number[] = [];
    let sumX = 0;
    let sumY = 0;
    let minX = width;
    let maxX = 0;

    while (head < tail) {
      const curr = queue[head++];
      pixels.push(curr);
      const x = curr % width;
      const y = (curr - x) / width;
      sumX += x;
      sumY += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;

      // 4-connected neighbors
      if (x > 0) {
        const left = curr - 1;
        if (!visited[left] && alpha[left] >= ALPHA_THRESHOLD) {
          visited[left] = 1;
          queue[tail++] = left;
        }
      }
      if (x + 1 < width) {
        const right = curr + 1;
        if (!visited[right] && alpha[right] >= ALPHA_THRESHOLD) {
          visited[right] = 1;
          queue[tail++] = right;
        }
      }
      if (y > 0) {
        const up = curr - width;
        if (!visited[up] && alpha[up] >= ALPHA_THRESHOLD) {
          visited[up] = 1;
          queue[tail++] = up;
        }
      }
      if (y + 1 < height) {
        const down = curr + width;
        if (!visited[down] && alpha[down] >= ALPHA_THRESHOLD) {
          visited[down] = 1;
          queue[tail++] = down;
        }
      }
    }

    // Ignore tiny 1-2px antialiasing dust
    if (pixels.length >= 4) {
      components.push({
        pixels,
        cx: sumX / pixels.length,
        cy: sumY / pixels.length,
        minX,
        maxX,
      });
    }
  }

  return components.sort((a, b) => b.pixels.length - a.pixels.length);
}

function checkDotComponentsTouched(
  dotComponents: ComponentInfo[],
  expectedCount: number,
  width: number,
  touchAlpha: Uint8ClampedArray
): boolean {
  if (expectedCount === 0) return true;
  if (dotComponents.length === 0) return false;

  // Normal case: each dot is its own component
  if (dotComponents.length >= expectedCount) {
    return dotComponents.every((comp) => {
      let touched = 0;
      for (const p of comp.pixels) {
        if (touchAlpha[p] >= ALPHA_THRESHOLD) touched++;
      }
      return touched / comp.pixels.length >= 0.25;
    });
  }

  // Fallback if two adjacent dots (e.g. ت or ث) merged horizontally in font rendering:
  // divide horizontal span into `expectedCount` buckets and require each bucket to have ink overlap
  const allPixels = dotComponents.flatMap((c) => c.pixels);
  let minX = width;
  let maxX = 0;
  for (const p of allPixels) {
    const x = p % width;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
  }
  const span = Math.max(1, maxX - minX + 1);
  const bucketTotal = new Array<number>(expectedCount).fill(0);
  const bucketHit = new Array<number>(expectedCount).fill(0);

  for (const p of allPixels) {
    const x = p % width;
    const b = Math.min(
      expectedCount - 1,
      Math.floor(((x - minX) / span) * expectedCount)
    );
    bucketTotal[b]++;
    if (touchAlpha[p] >= ALPHA_THRESHOLD) {
      bucketHit[b]++;
    }
  }

  for (let i = 0; i < expectedCount; i++) {
    if (bucketTotal[i] > 0 && bucketHit[i] / bucketTotal[i] < 0.2) {
      return false;
    }
  }
  return true;
}

export function evaluateTracingMasks(input: TracingEvaluationInput): TracingEvaluationResult {
  const {
    width,
    height,
    letter,
    modelAlpha,
    toleranceAlpha,
    inkAlpha,
    influenceAlpha,
    dotTouchAlpha = influenceAlpha,
  } = input;

  const total = width * height;
  let modelPixels = 0;
  let coveredModelPixels = 0;
  let inkPixels = 0;
  let inkInTolerance = 0;

  for (let i = 0; i < total; i++) {
    const isModel = modelAlpha[i] >= ALPHA_THRESHOLD;
    const isInfluence = influenceAlpha[i] >= ALPHA_THRESHOLD;
    const isInk = inkAlpha[i] >= ALPHA_THRESHOLD;
    const isTolerance = toleranceAlpha[i] >= ALPHA_THRESHOLD;

    if (isModel) {
      modelPixels++;
      if (isInfluence) {
        coveredModelPixels++;
      }
    }

    if (isInk) {
      inkPixels++;
      if (isTolerance) {
        inkInTolerance++;
      }
    }
  }

  if (inkPixels < 25) {
    return {
      passed: false,
      coverage: 0,
      precision: 0,
      reason: 'empty',
      feedback: 'Il manque une partie de la lettre',
    };
  }

  const coverage = modelPixels > 0 ? coveredModelPixels / modelPixels : 0;
  const precision = inkPixels > 0 ? inkInTolerance / inkPixels : 0;

  // Check precision first if player scribbled way outside
  if (precision < MIN_PRECISION) {
    return {
      passed: false,
      coverage,
      precision,
      reason: 'outside',
      feedback: 'Ton trait sort de la lettre, suis le modèle de plus près',
    };
  }

  // Check dots for dotted letters (ب, ت, ث, ن)
  const dotSpec = LETTER_DOT_SPECS[letter];
  if (dotSpec && (dotSpec.expectedAbove > 0 || dotSpec.expectedBelow > 0)) {
    const components = findConnectedComponents(modelAlpha, width, height);
    if (components.length >= 2) {
      const mainBody = components[0];
      const dotComponents = components.slice(1);
      const aboveDots = dotComponents.filter((c) => c.cy < mainBody.cy);
      const belowDots = dotComponents.filter((c) => c.cy > mainBody.cy);

      if (
        dotSpec.expectedAbove > 0 &&
        !checkDotComponentsTouched(aboveDots, dotSpec.expectedAbove, width, dotTouchAlpha)
      ) {
        return {
          passed: false,
          coverage,
          precision,
          reason: 'missing_dot_above',
          feedback: 'Il manque un point au-dessus',
        };
      }

      if (
        dotSpec.expectedBelow > 0 &&
        !checkDotComponentsTouched(belowDots, dotSpec.expectedBelow, width, dotTouchAlpha)
      ) {
        return {
          passed: false,
          coverage,
          precision,
          reason: 'missing_dot_below',
          feedback: 'Il manque un point en dessous',
        };
      }
    }
  }

  if (coverage < MIN_COVERAGE) {
    return {
      passed: false,
      coverage,
      precision,
      reason: 'incomplete',
      feedback: 'Il manque une partie de la lettre',
    };
  }

  return {
    passed: true,
    coverage,
    precision,
    reason: 'success',
    feedback: 'Bravo, beau tracé !',
  };
}

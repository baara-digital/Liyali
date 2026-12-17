import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Eraser,
  Check,
  ArrowLeft,
  Eye,
  EyeOff,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { evaluateTracingMasks, TracingEvaluationResult } from '../../game/tracing';

import { ReviewModelStyle } from '../../game/writingReview';

interface Point {
  x: number;
  y: number;
}

type Stroke = Point[];

interface WritingCanvasProps {
  letter: string;
  letterName: string;
  modelStyle?: ReviewModelStyle;
  externalHintActive?: boolean;
  hideModeToggles?: boolean;
  hintSlot?: React.ReactNode;
  onSuccess: (result: TracingEvaluationResult) => void;
  onAttemptFailed?: (result: TracingEvaluationResult) => void;
  onSkipWithoutReward?: () => void;
  skipLabel?: string;
}

const MAX_ATTEMPTS = 3;

function getCenteredLetterMetrics(
  ctx: CanvasRenderingContext2D,
  letter: string,
  width: number,
  height: number
) {
  const fontSize = Math.round(height * 0.70);
  const font = `${fontSize}px "Amiri", "Traditional Arabic", serif`;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const metrics = ctx.measureText(letter);
  const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.55;
  const descent = metrics.actualBoundingBoxDescent || fontSize * 0.2;
  const x = width / 2;
  const y = height / 2 + (ascent - descent) / 2;
  return { font, x, y };
}

function drawStrokesOnContext(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  lineWidth: number,
  strokeStyle: string
) {
  ctx.save();
  ctx.setLineDash([]);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = lineWidth;
  ctx.strokeStyle = strokeStyle;

  for (const stroke of strokes) {
    if (stroke.length === 0) continue;
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    if (stroke.length === 1) {
      ctx.lineTo(stroke[0].x + 0.1, stroke[0].y + 0.1);
    } else {
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

function extractAlphaChannel(imageData: ImageData): Uint8ClampedArray {
  const data = imageData.data;
  const alpha = new Uint8ClampedArray(imageData.width * imageData.height);
  for (let i = 0, p = 3; i < alpha.length; i++, p += 4) {
    alpha[i] = data[p];
  }
  return alpha;
}

export const WritingCanvas: React.FC<WritingCanvasProps> = ({
  letter,
  letterName,
  modelStyle = 'normal',
  externalHintActive = false,
  hideModeToggles = false,
  hintSlot,
  onSuccess,
  onAttemptFailed,
  onSkipWithoutReward,
  skipLabel = 'Continuer sans récompense',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokesRef = useRef<Stroke[]>([]);
  const canvasSizeRef = useRef<{ width: number; height: number }>({ width: 320, height: 224 });

  const [fontsReady, setFontsReady] = useState(false);
  const [sansModele, setSansModele] = useState(modelStyle === 'hidden');
  const [showModel, setShowModel] = useState(modelStyle !== 'hidden');
  const [attempts, setAttempts] = useState(0);
  const [passed, setPassed] = useState(false);
  const [evalResult, setEvalResult] = useState<TracingEvaluationResult | null>(null);

  useEffect(() => {
    let active = true;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }
    return () => {
      active = false;
    };
  }, []);

  // Reset per letter or modelStyle change
  useEffect(() => {
    strokesRef.current = [];
    isDrawingRef.current = false;
    setAttempts(0);
    setPassed(false);
    setEvalResult(null);
    const hidden = modelStyle === 'hidden';
    setSansModele(hidden);
    setShowModel(!hidden);
  }, [letter, modelStyle]);

  const redrawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cssWidth = Math.max(260, Math.round(rect.width));
    const cssHeight = Math.max(200, Math.round(rect.height));
    canvasSizeRef.current = { width: cssWidth, height: cssHeight };

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.floor(cssWidth * dpr);
    const targetH = Math.floor(cssHeight * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    // Subtle baseline guide
    ctx.save();
    ctx.strokeStyle = 'rgba(154, 108, 34, 0.25)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(24, Math.round(cssHeight * 0.62));
    ctx.lineTo(cssWidth - 24, Math.round(cssHeight * 0.62));
    ctx.stroke();
    ctx.restore();

    // Visible model watermark (Amiri, ~70% height)
    const shouldRenderModel = externalHintActive || (showModel && !hideModeToggles);
    if (shouldRenderModel && fontsReady) {
      const { font, x, y } = getCenteredLetterMetrics(ctx, letter, cssWidth, cssHeight);
      const isFaint = !externalHintActive && modelStyle === 'faint';
      ctx.save();
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = isFaint ? 'rgba(154, 108, 34, 0.11)' : 'rgba(154, 108, 34, 0.35)';
      ctx.fillText(letter, x, y);

      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = isFaint ? 'rgba(122, 82, 22, 0.18)' : 'rgba(122, 82, 22, 0.58)';
      ctx.strokeText(letter, x, y);
      ctx.restore();
    }

    // Player ink strokes (lineWidth 14)
    drawStrokesOnContext(ctx, strokesRef.current, 14, '#2A190E');
    ctx.restore();
  }, [externalHintActive, fontsReady, hideModeToggles, letter, modelStyle, showModel]);

  useEffect(() => {
    redrawCanvas();
    const handleResize = () => redrawCanvas();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [redrawCanvas]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (passed || attempts >= MAX_ATTEMPTS) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    isDrawingRef.current = true;
    strokesRef.current.push([pt]);
    redrawCanvas();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const pt = getPoint(e);
    const currentStroke = strokesRef.current[strokesRef.current.length - 1];
    if (currentStroke) {
      currentStroke.push(pt);
      redrawCanvas();
    }
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleClear = () => {
    strokesRef.current = [];
    setEvalResult(null);
    redrawCanvas();
  };

  const handleToggleSansModele = () => {
    const next = !sansModele;
    setSansModele(next);
    setShowModel(!next);
  };

  const handleVerify = () => {
    if (passed || attempts >= MAX_ATTEMPTS) return;
    const { width, height } = canvasSizeRef.current;

    const createOffscreen = () => {
      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      return off;
    };

    // 1. Masque modèle : fillText
    const modelCanvas = createOffscreen();
    const modelCtx = modelCanvas.getContext('2d')!;
    const { font, x, y } = getCenteredLetterMetrics(modelCtx, letter, width, height);
    modelCtx.font = font;
    modelCtx.textAlign = 'center';
    modelCtx.textBaseline = 'alphabetic';
    modelCtx.fillStyle = '#000';
    modelCtx.fillText(letter, x, y);

    // 2. Zone de tolérance : strokeText (lineWidth 36) + fillText
    const tolCanvas = createOffscreen();
    const tolCtx = tolCanvas.getContext('2d')!;
    tolCtx.font = font;
    tolCtx.textAlign = 'center';
    tolCtx.textBaseline = 'alphabetic';
    tolCtx.lineJoin = 'round';
    tolCtx.lineCap = 'round';
    tolCtx.lineWidth = 36;
    tolCtx.strokeStyle = '#000';
    tolCtx.strokeText(letter, x, y);
    tolCtx.fillStyle = '#000';
    tolCtx.fillText(letter, x, y);

    // 3. Encre du joueur : lineWidth 14
    const inkCanvas = createOffscreen();
    const inkCtx = inkCanvas.getContext('2d')!;
    drawStrokesOnContext(inkCtx, strokesRef.current, 14, '#000');

    // 4. Zone d'influence (~20px rayon) : lineWidth 40
    const infCanvas = createOffscreen();
    const infCtx = infCanvas.getContext('2d')!;
    drawStrokesOnContext(infCtx, strokesRef.current, 40, '#000');

    // 5. Précision pour les points (lineWidth 22)
    const dotCanvas = createOffscreen();
    const dotCtx = dotCanvas.getContext('2d')!;
    drawStrokesOnContext(dotCtx, strokesRef.current, 22, '#000');

    const result = evaluateTracingMasks({
      width,
      height,
      letter,
      modelAlpha: extractAlphaChannel(modelCtx.getImageData(0, 0, width, height)),
      toleranceAlpha: extractAlphaChannel(tolCtx.getImageData(0, 0, width, height)),
      inkAlpha: extractAlphaChannel(inkCtx.getImageData(0, 0, width, height)),
      influenceAlpha: extractAlphaChannel(infCtx.getImageData(0, 0, width, height)),
      dotTouchAlpha: extractAlphaChannel(dotCtx.getImageData(0, 0, width, height)),
    });

    setEvalResult(result);

    if (result.passed) {
      setPassed(true);
      onSuccess(result);
    } else {
      setAttempts((a) => a + 1);
      onAttemptFailed?.(result);
    }
  };

  const outOfAttempts = !passed && attempts >= MAX_ATTEMPTS;

  return (
    <div className="space-y-3">
      {/* Top Info & Mode Controls (without stroke count!) */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#E2D9C5]">
        <span className="inline-flex items-center gap-1.5">
          <ArrowLeft className="w-3.5 h-3.5 text-[#F5C542]" />
          <span>Trace de droite à gauche · {letterName}</span>
        </span>
        <span className="font-bold text-[#F5C542] tabular-nums">
          Essai {Math.min(attempts + (passed ? 0 : 1), MAX_ATTEMPTS)}/{MAX_ATTEMPTS}
        </span>
      </div>

      {/* Model Visibility, Difficulty Mode Toggles & Optional Hint Slot */}
      {(!hideModeToggles || hintSlot) && (
        <div className="flex flex-wrap items-center gap-2">
          {!hideModeToggles && (
            <>
              <button
                type="button"
                onClick={() => setShowModel((v) => !v)}
                className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#F5C542]/35 bg-[#12163D] text-xs font-bold text-[#FDE68A] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {showModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showModel ? 'Cacher le modèle' : 'Voir le modèle'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleSansModele}
                aria-pressed={sansModele}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                  sansModele
                    ? 'border-[#2DD4BF] bg-[#0F2C3D] text-[#CCFBF1]'
                    : 'border-white/15 bg-[#0B102B] text-[#D6CEBA]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Mode : {sansModele ? 'Sans modèle' : 'Avec modèle'}</span>
              </button>
            </>
          )}
          {hintSlot}
        </div>
      )}

      {/* Parchment Drawing Canvas */}
      <div className="relative h-56 sm:h-64 w-full rounded-2xl parchment-card overflow-hidden select-none touch-none">
        <canvas
          ref={canvasRef}
          data-testid="writing-canvas"
          aria-label={`Zone de dessin pour tracer la lettre ${letterName}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 h-full w-full cursor-crosshair touch-none"
        />
      </div>

      {/* Evaluation Feedback */}
      {evalResult && (
        <div
          role="status"
          className={`rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-bold flex items-start gap-2 ${
            evalResult.passed
              ? 'border-[#2DD4BF]/50 bg-[#0D2E2B] text-[#CCFBF1]'
              : 'border-[#FB923C]/50 bg-[#3B1E10] text-[#FFEDD5]'
          }`}
        >
          {evalResult.passed ? (
            <CheckCircle2 className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#FB923C] shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p>{evalResult.feedback}</p>
            {!evalResult.passed && outOfAttempts && (
              <p className="text-xs font-normal text-[#FDBA74]">
                Tu as utilisé tes 3 essais pour cette lettre. Tu peux continuer sans récompense.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleClear}
          disabled={passed || outOfAttempts}
          className="min-h-[44px] px-4 py-2 rounded-xl border border-[#F5C542]/35 bg-[#12163D] text-[#E2D9C5] hover:bg-[#1B2054] inline-flex items-center gap-2 text-sm font-semibold cursor-pointer whitespace-nowrap disabled:opacity-45"
        >
          <Eraser className="w-4 h-4" />
          <span>Effacer</span>
        </button>

        {outOfAttempts && onSkipWithoutReward ? (
          <button
            type="button"
            onClick={onSkipWithoutReward}
            className="min-h-[44px] flex-1 px-5 py-2 rounded-xl border border-[#FB923C]/50 bg-[#3B1E10] text-[#FFEDD5] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <span>{skipLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={passed || outOfAttempts}
            onClick={handleVerify}
            className="min-h-[44px] flex-1 px-5 py-2 rounded-xl gold-cta font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <Check className="w-4 h-4" />
            <span>{passed ? 'Validé' : 'Vérifier'}</span>
          </button>
        )}
      </div>
    </div>
  );
};

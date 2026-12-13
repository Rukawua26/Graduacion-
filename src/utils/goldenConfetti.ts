import confetti from 'canvas-confetti';

type ConfettiEmitter = ReturnType<typeof confetti.create>;

let confettiEmitter: ConfettiEmitter | null = null;

function getConfettiEmitter(): ConfettiEmitter | null {
  if (typeof document === 'undefined' || !document.body) return null;
  if (confettiEmitter) return confettiEmitter;

  const canvas = document.createElement('canvas');
  Object.assign(canvas.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '100',
  });
  document.body.appendChild(canvas);
  // The default worker uses a blob URL, which production CSP blocks.
  confettiEmitter = confetti.create(canvas, { resize: true, useWorker: false });
  return confettiEmitter;
}

// Palette of silver, platinum, diamond shimmer, and ice hues
export const GOLDEN_PALETTE = [
  '#FFFFFF', // Pure Metallic White
  '#F8FAFC', // Platinum Sparkle
  '#F1F5F9', // Bright Silver
  '#E2E8F0', // Metallic Silver
  '#CBD5E1', // Deep Silver
  '#94A3B8', // Steel Silver
  '#64748B', // Platinum Shadow
  '#E0E7FF', // Silver Crystal
];

/**
 * Triggers a multi-stage silver confetti rain effect.
 * Includes:
 * 1. An initial explosive golden burst
 * 2. Cascading golden rain falling from the top across the screen for several seconds
 * 3. Left & Right golden cannons
 */
export function triggerGoldenConfettiRain(durationMs: number = 4000): void {
  // Check if browser / environment is ready
  if (typeof window === 'undefined') return;
  const launchConfetti = getConfettiEmitter();
  if (!launchConfetti) return;

  const animationEnd = Date.now() + durationMs;

  // 1. Initial Grand Golden Explosion
  try {
      launchConfetti({
      particleCount: 90,
      spread: 100,
      startVelocity: 45,
      origin: { x: 0.5, y: 0.6 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'circle', 'square'],
      scalar: 1.2,
      ticks: 350,
      gravity: 0.9,
    });
  } catch (e) {
    console.error('Error launching initial confetti', e);
  }

  // 2. Cascading Golden Rain Interval (falls gracefully from top)
  const rainInterval = window.setInterval(() => {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      clearInterval(rainInterval);
      return;
    }

    const particleCount = Math.floor(18 * (timeLeft / durationMs)) + 6;

    // Golden rain drop 1: Left-to-Center top
    launchConfetti({
      particleCount,
      angle: 270, // Straight down
      spread: 60,
      origin: { x: Math.random() * 0.5, y: -0.05 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'square', 'circle'],
      scalar: Math.random() * 0.6 + 0.8,
      ticks: 400,
      gravity: 0.65, // Gentle floating fall
      drift: (Math.random() - 0.5) * 0.4,
      startVelocity: Math.random() * 15 + 10,
    });

    // Golden rain drop 2: Center-to-Right top
    launchConfetti({
      particleCount,
      angle: 270,
      spread: 60,
      origin: { x: Math.random() * 0.5 + 0.5, y: -0.05 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'square', 'circle'],
      scalar: Math.random() * 0.6 + 0.8,
      ticks: 400,
      gravity: 0.65,
      drift: (Math.random() - 0.5) * 0.4,
      startVelocity: Math.random() * 15 + 10,
    });
  }, 220);

  // 3. Side Gold Cannons at 600ms & 1400ms
  setTimeout(() => {
    launchConfetti({
      particleCount: 50,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.75 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'circle'],
      scalar: 1.1,
    });
    launchConfetti({
      particleCount: 50,
      angle: 120,
      spread: 65,
      origin: { x: 1, y: 0.75 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'circle'],
      scalar: 1.1,
    });
  }, 600);

  setTimeout(() => {
    launchConfetti({
      particleCount: 65,
      angle: 70,
      spread: 75,
      origin: { x: 0.05, y: 0.7 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'square'],
      scalar: 1.3,
    });
    launchConfetti({
      particleCount: 65,
      angle: 110,
      spread: 75,
      origin: { x: 0.95, y: 0.7 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'square'],
      scalar: 1.3,
    });
  }, 1400);
}

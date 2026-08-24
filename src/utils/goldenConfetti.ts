import confetti from 'canvas-confetti';

// Palette of luxury gold, champagne, amber, and shimmer hues
export const GOLDEN_PALETTE = [
  '#FFD700', // Pure Gold
  '#F59E0B', // Amber Gold
  '#FBBF24', // Warm Sunlight Gold
  '#D97706', // Bronze Gold
  '#B45309', // Deep Rich Gold
  '#FEF08A', // Pale Champagne
  '#FFFBEB', // Diamond Sparkle White
  '#EAB308', // Classic Yellow Gold
  '#CA8A04', // Antique Gold
];

/**
 * Triggers a spectacular multi-stage Golden Confetti Rain effect.
 * Includes:
 * 1. An initial explosive golden burst
 * 2. Cascading golden rain falling from the top across the screen for several seconds
 * 3. Left & Right golden cannons
 */
export function triggerGoldenConfettiRain(durationMs: number = 4000): void {
  // Check if browser / environment is ready
  if (typeof window === 'undefined') return;

  const animationEnd = Date.now() + durationMs;

  // 1. Initial Grand Golden Explosion
  try {
    confetti({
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
    confetti({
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
    confetti({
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
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.75 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'circle'],
      scalar: 1.1,
    });
    confetti({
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
    confetti({
      particleCount: 65,
      angle: 70,
      spread: 75,
      origin: { x: 0.05, y: 0.7 },
      colors: GOLDEN_PALETTE,
      shapes: ['star', 'square'],
      scalar: 1.3,
    });
    confetti({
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

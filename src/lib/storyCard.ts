import type { Student } from '@/types';
import type { Brand } from '@/config/brand';
import { LOGO } from '@/config/logo';
import { EXAMS, formatScore, formatScoreFull } from './exams';
import type { I18n } from '@/i18n';
import { AVATAR_BG, AVATAR_SHAPES, avatarKind } from './avatar';

const W = 1080;
const H = 1920;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = src;
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Renders a 1080×1920 social story card and resolves with a PNG blob. */
export async function renderStoryCard(s: Student, BRAND: Brand, { t, tx }: I18n): Promise<Blob> {
  // The browser fetches each alphabet of the font separately: load every letter group the card can use.
  await Promise.all(['500', '600', '700', '800'].map((w) => document.fonts?.load(`${w} 40px Manrope`, 'AʻЯ→✓'))).catch(() => {});
  await document.fonts?.ready;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not supported');

  // Background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0a3f78');
  bg.addColorStop(0.5, '#0a74d1');
  bg.addColorStop(1, '#38b6ff');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft glows
  const glow = (x: number, y: number, r: number, c: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  };
  glow(900, 260, 520, 'rgba(142,209,255,0.45)');
  glow(120, 1500, 600, 'rgba(45,212,191,0.18)');

  // Subtle grid
  ctx.strokeStyle = 'rgba(255,255,255,0.04)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }

  // Brand
  // Logo mark: white disc with the blue D + bird (100-unit paths scaled to 92px)
  ctx.save();
  ctx.translate(86, 106);
  ctx.scale(0.92, 0.92);
  ctx.beginPath();
  ctx.arc(50, 50, 50, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.fillStyle = LOGO.colors.to;
  [LOGO.upper, LOGO.lower, LOGO.bird].forEach((d) => ctx.fill(new Path2D(d)));
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px Manrope, sans-serif';
  ctx.fillText(BRAND.name.toUpperCase(), 196, 154);

  // Photo / silhouette portrait
  const cx = W / 2;
  const cy = 560;
  const r = 230;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  let drewPhoto = false;
  if (s.photo) {
    try {
      const img = await loadImage(s.photo);
      const scale = Math.max((r * 2) / img.width, (r * 2) / img.height);
      ctx.drawImage(img, cx - (img.width * scale) / 2, cy - (img.height * scale) / 2, img.width * scale, img.height * scale);
      drewPhoto = true;
    } catch {
      /* fall back to the silhouette */
    }
  }
  if (!drewPhoto) {
    const pg = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    pg.addColorStop(0, AVATAR_BG[0]);
    pg.addColorStop(1, AVATAR_BG[1]);
    ctx.fillStyle = pg;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.translate(cx - r, cy - r);
    ctx.scale((r * 2) / 100, (r * 2) / 100);
    AVATAR_SHAPES[avatarKind(s.fullName)].forEach((p) => {
      ctx.fillStyle = p.fill;
      ctx.fill(new Path2D(p.d));
    });
  }
  ctx.restore();

  // Verified pill
  if (s.isVerified) {
    ctx.font = '700 30px Manrope, sans-serif';
    const label = `✓  ${t('Verified result')}`;
    const tw = ctx.measureText(label).width + 64;
    roundRect(ctx, cx - tw / 2, cy + r - 10, tw, 64, 32);
    ctx.fillStyle = '#10b981';
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + r + 22);
  }

  // Name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fff';
  ctx.font = '800 84px Manrope, sans-serif';
  // Long names shrink to keep a margin on both sides.
  const nameSize = Math.min(84, Math.floor((84 * (W - 160)) / ctx.measureText(s.fullName).width));
  ctx.font = `800 ${nameSize}px Manrope, sans-serif`;
  ctx.fillText(s.fullName, cx, 980);
  ctx.font = '500 36px Manrope, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText(`${tx(EXAMS[s.examType].label)} · ${s.achievementYear}`, cx, 1040);

  // Score card
  roundRect(ctx, 110, 1110, W - 220, 470, 48);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.font = '600 32px Manrope, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillText(t('FINAL RESULT'), cx, 1190);
  ctx.font = '800 220px Manrope, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(formatScore(s.examType, s.finalScore), cx, 1400);

  ctx.font = '600 40px Manrope, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText(
    [
      s.startingScore !== null ? `${formatScore(s.examType, s.startingScore)}  →  ${formatScore(s.examType, s.finalScore)}` : `${EXAMS[s.examType].short === 'CEFR' ? 'CEFR' : tx(EXAMS[s.examType].label)} ${formatScoreFull(s.examType, s.finalScore)}`,
      s.studyDurationMonths !== null ? t('{n} months', { n: s.studyDurationMonths }) : null,
    ]
      .filter(Boolean)
      .join('   ·   '),
    cx,
    1500,
  );

  // Footer
  ctx.font = '500 32px Manrope, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  if (s.teacher) ctx.fillText(`${t('Teacher')}: ${s.teacher}`, cx, 1680);
  ctx.font = '700 36px Manrope, sans-serif';
  ctx.fillStyle = '#fff';
  ctx.fillText(t('Every result is the start of a *bigger dream*.').replace(/\*/g, ''), cx, 1760);

  if (s.isDemo) {
    roundRect(ctx, cx - 250, 1810, 500, 60, 30);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.font = '800 28px Manrope, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText(t('DEMO — sample data'), cx, 1841);
  }

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create the image'))), 'image/png'),
  );
}

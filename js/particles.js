import { asset } from './audio.js?v=20261221-sfx3';

function loadImg(src) {
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  return img;
}

const confettiImages = [1, 2, 3, 4, 5].map((n) => loadImg(asset(`decoracion/confetti-doozie-${n}.png`)));
const emojiCache = new Map();

function getEmojiImage(name) {
  if (!emojiCache.has(name)) emojiCache.set(name, loadImg(asset(`objetos/${name}.png`)));
  return emojiCache.get(name);
}

// Tuned for giant 3840x2160 modular dollhouse world coordinates
export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.bubbles = [];
    this.ripples = [];
  }

  clear() {
    this.particles = [];
    this.bubbles = [];
    this.ripples = [];
  }

  addRipple(x, y, color = '#ffffff') {
    this.ripples.push({ x, y, r: 22, maxR: 120, alpha: 0.92, color });
  }

  spawnDust(x, y) {
    this.particles.push({
      kind: 'dust',
      x: x + (Math.random() - 0.5) * 24,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 44,
      vy: -24 - Math.random() * 28,
      size: 8 + Math.random() * 9,
      life: 0.48 + Math.random() * 0.25,
      maxLife: 0.72,
      color: 'rgba(255,255,255,0.78)',
    });
  }

  spawnConfetti(x, y, count = 22) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 210 + Math.random() * 290;
      this.particles.push({
        kind: 'confetti',
        img: confettiImages[i % confettiImages.length],
        x: x + (Math.random() - 0.5) * 50,
        y: y + (Math.random() - 0.5) * 32,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 65,
        gravity: 420,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        size: 52 + Math.random() * 34,
        life: 1.55 + Math.random() * 0.9,
        maxLife: 2.45,
      });
    }
  }

  spawnEmojiBurst(emojiName, x, y, count = 7, spread = 220) {
    const img = getEmojiImage(emojiName);
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.75;
      const speed = 110 + Math.random() * spread;
      this.particles.push({
        kind: 'emoji',
        img,
        x: x + (Math.random() - 0.5) * 48,
        y: y + (Math.random() - 0.5) * 28,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 55,
        gravity: 160,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 2.4,
        size: 54 + Math.random() * 32,
        life: 1.05 + Math.random() * 0.65,
        maxLife: 1.7,
      });
    }
  }

  spawnWaterDrops(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'drop',
        x: x + (Math.random() - 0.5) * 65,
        y: y + (Math.random() - 0.5) * 24,
        vx: -140 - Math.random() * 110,
        vy: -50 + Math.random() * 90,
        gravity: 390,
        size: 8 + Math.random() * 6,
        life: 0.8 + Math.random() * 0.4,
        maxLife: 1.2,
        color: '#63d8ff',
      });
    }
  }

  spawnSparkles(x, y, count = 14, colors = ['#ffe46b', '#ff8bb3', '#7fe7f5', '#c59dff']) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 85 + Math.random() * 155;
      this.particles.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        gravity: 65,
        size: 11 + Math.random() * 10,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 5,
        color: colors[i % colors.length],
        life: 0.85 + Math.random() * 0.5,
        maxLife: 1.35,
      });
    }
  }

  spawnInteractiveBubbles(x, y, count = 7) {
    for (let i = 0; i < count; i++) {
      if (this.bubbles.length >= 24) this.bubbles.shift();
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 210,
        y: y - Math.random() * 60,
        vx: (Math.random() - 0.5) * 54,
        vy: -58 - Math.random() * 56,
        r: 46 + Math.random() * 30,
        wobble: Math.random() * Math.PI * 2,
        hue: [195, 290, 330, 170][i % 4],
      });
    }
  }

  popBubbleAt(x, y) {
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + 28) {
        this.bubbles.splice(i, 1);
        this.spawnSparkles(b.x, b.y, 12, ['#9ff2ff', '#ffb3de', '#fff29c', '#ffffff']);
        this.addRipple(b.x, b.y, '#9ff2ff');
        return b;
      }
    }
    return null;
  }

  update(delta) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= delta;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      if (p.gravity) p.vy += p.gravity * delta;
      if (p.kind === 'confetti') p.vx *= 0.985;
      if (p.vrot) p.rot += p.vrot * delta;
    }

    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.wobble += delta * 2.6;
      b.x += (b.vx + Math.sin(b.wobble) * 28) * delta;
      b.y += b.vy * delta;
      if (b.y < -b.r - 20) this.bubbles.splice(i, 1);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += delta * 210;
      r.alpha -= delta * 1.9;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }
  }

  draw(ctx) {
    this.drawRipples(ctx);
    this.drawForeground(ctx);
  }

  drawRipples(ctx) {
    for (const r of this.ripples) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawForeground(ctx) {
    for (const b of this.bubbles) {
      ctx.save();
      const grad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      grad.addColorStop(0, 'rgba(255,255,255,0.85)');
      grad.addColorStop(0.55, `hsla(${b.hue}, 88%, 82%, 0.34)`);
      grad.addColorStop(1, `hsla(${(b.hue + 40) % 360}, 92%, 74%, 0.65)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.beginPath();
      ctx.ellipse(b.x - b.r * 0.32, b.y - b.r * 0.34, b.r * 0.24, b.r * 0.14, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const p of this.particles) {
      const alpha = Math.min(1, p.life / Math.min(0.45, p.maxLife));
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      if (p.kind === 'dust') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'drop') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 0.7, p.size * 1.2, 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'star') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? p.size : p.size * 0.38;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else if ((p.kind === 'confetti' || p.kind === 'emoji') && p.img?.complete && p.img.naturalWidth > 0) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      }
      ctx.restore();
    }
  }
}

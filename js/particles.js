import { asset } from './audio.js';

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
    this.ripples.push({ x, y, r: 8, maxR: 52, alpha: 0.9, color });
  }

  spawnDust(x, y) {
    this.particles.push({
      kind: 'dust',
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 28,
      vy: -14 - Math.random() * 18,
      size: 5 + Math.random() * 6,
      life: 0.45 + Math.random() * 0.25,
      maxLife: 0.7,
      color: 'rgba(255,255,255,0.75)',
    });
  }

  spawnConfetti(x, y, count = 20) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 130 + Math.random() * 190;
      this.particles.push({
        kind: 'confetti',
        img: confettiImages[i % confettiImages.length],
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 260,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 8,
        size: 24 + Math.random() * 18,
        life: 1.5 + Math.random() * 0.9,
        maxLife: 2.4,
      });
    }
  }

  spawnEmojiBurst(emojiName, x, y, count = 7, spread = 140) {
    const img = getEmojiImage(emojiName);
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
      const speed = 70 + Math.random() * spread;
      this.particles.push({
        kind: 'emoji',
        img,
        x: x + (Math.random() - 0.5) * 28,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        gravity: 95,
        rot: (Math.random() - 0.5) * 0.5,
        vrot: (Math.random() - 0.5) * 2.4,
        size: 26 + Math.random() * 16,
        life: 1.0 + Math.random() * 0.65,
        maxLife: 1.65,
      });
    }
  }

  spawnWaterDrops(x, y, count = 14) {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        kind: 'drop',
        x: x + (Math.random() - 0.5) * 40,
        y: y + (Math.random() - 0.5) * 16,
        vx: -85 - Math.random() * 65,
        vy: -30 + Math.random() * 60,
        gravity: 240,
        size: 5 + Math.random() * 4,
        life: 0.75 + Math.random() * 0.4,
        maxLife: 1.15,
        color: '#63d8ff',
      });
    }
  }

  spawnSparkles(x, y, count = 12, colors = ['#ffe46b', '#ff8bb3', '#7fe7f5', '#c59dff']) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const speed = 55 + Math.random() * 100;
      this.particles.push({
        kind: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        gravity: 40,
        size: 7 + Math.random() * 7,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 5,
        color: colors[i % colors.length],
        life: 0.8 + Math.random() * 0.5,
        maxLife: 1.3,
      });
    }
  }

  spawnInteractiveBubbles(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      if (this.bubbles.length >= 22) this.bubbles.shift();
      this.bubbles.push({
        x: x + (Math.random() - 0.5) * 120,
        y: y - Math.random() * 35,
        vx: (Math.random() - 0.5) * 32,
        vy: -36 - Math.random() * 34,
        r: 22 + Math.random() * 18,
        wobble: Math.random() * Math.PI * 2,
        hue: [195, 290, 330, 170][i % 4],
      });
    }
  }

  popBubbleAt(x, y) {
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      if (Math.hypot(x - b.x, y - b.y) <= b.r + 16) {
        this.bubbles.splice(i, 1);
        this.spawnSparkles(b.x, b.y, 10, ['#9ff2ff', '#ffb3de', '#fff29c', '#ffffff']);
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
      b.x += (b.vx + Math.sin(b.wobble) * 18) * delta;
      b.y += b.vy * delta;
      if (b.y < -b.r - 10) this.bubbles.splice(i, 1);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.r += delta * 130;
      r.alpha -= delta * 1.9;
      if (r.alpha <= 0) this.ripples.splice(i, 1);
    }
  }

  drawRipples(ctx) {
    for (const r of this.ripples) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.r, r.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawForeground(ctx) {
    // Interactive bubbles
    for (const b of this.bubbles) {
      ctx.save();
      const grad = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      grad.addColorStop(0, 'rgba(255,255,255,0.82)');
      grad.addColorStop(0.55, `hsla(${b.hue}, 88%, 82%, 0.32)`);
      grad.addColorStop(1, `hsla(${(b.hue + 40) % 360}, 92%, 74%, 0.62)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      // Glossy highlight
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.ellipse(b.x - b.r * 0.32, b.y - b.r * 0.34, b.r * 0.24, b.r * 0.14, -0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Particles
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

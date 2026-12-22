// Studio 3D Plush Toy Prop Renderer for La casa de perritos de Doozie.
// Renders all 31 cohesive matte clay/felt 3D miniature dollhouse furniture sprites
// from assets/objetos/props3d/<kind>.png with organic squash-and-stretch, floating,
// pouring, glowing magic effects, and grounded soft contact shadows!

import { asset } from './audio.js?v=20261221-sfx3';
import { getDepthScale } from './dollhouseWorld.js';
import { drawFloorPropCustomFX } from './houseInteractions.js';

const propSprites = new Map();

function getPropSprite(kind) {
  if (!propSprites.has(kind)) {
    const img = new Image();
    img.decoding = 'async';
    img.src = asset(`objetos/props3d/${kind}.png`);
    propSprites.set(kind, img);
  }
  return propSprites.get(kind);
}

function imgReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

// Carefully tuned dollhouse height (px in 5760x3240 world) & animation behavior for every prop
const PROP_VISUAL_CONFIG = {
  // Habitación de Doozie (Floor 3 Left)
  'doozie-sofa':      { h: 176, shadowW: 112, anim: 'squish',    glow: '#ff96c4' },
  'idea-table':       { h: 116, shadowW: 78,  anim: 'pop',       glow: '#ffbe66' },
  'doctor-kit':       { h: 122, shadowW: 76,  anim: 'wiggle',    glow: '#c298ff' },
  wardrobe:           { h: 214, shadowW: 96,  anim: 'pop',       glow: '#ff9ec2' },

  // Zona de los dulces sueños (Floor 3 Right)
  'dream-bed':        { h: 186, shadowW: 110, anim: 'float',     glow: '#d4b8ff' },
  'moon-lamp':        { h: 196, shadowW: 54,  anim: 'glow',      glow: '#fff099' },
  'popcorn-bowl':     { h: 118, shadowW: 68,  anim: 'hop',       glow: '#ffe680' },
  books:              { h: 198, shadowW: 84,  anim: 'pop',       glow: '#c9a6ff' },

  // Zona de manualidades (Floor 2 Left)
  'craft-buffet':     { h: 184, shadowW: 112, anim: 'pop',       glow: '#ff94bc' },
  'craft-skateboard': { h: 124, shadowW: 94,  anim: 'skate',     glow: '#7ee6ff' },
  'lantern-stool':    { h: 174, shadowW: 90,  anim: 'glow',      glow: '#ffd680' },
  'pompom-stand':     { h: 192, shadowW: 66,  anim: 'wiggle',    glow: '#ff94d4' },

  // Zona de burbujas (Floor 2 Right)
  'shell-tub':        { h: 174, shadowW: 112, anim: 'bubble',    glow: '#88f0ff' },
  'jellyfish-dryer':  { h: 188, shadowW: 78,  anim: 'glow',      glow: '#c9a8ff' },
  'fashion-runway':   { h: 158, shadowW: 108, anim: 'sparkle',   glow: '#ffe47a' },
  'shell-mirror':     { h: 204, shadowW: 86,  anim: 'glow',      glow: '#ffb8df' },

  // Jardín de los cachorros (Floor 1 Exterior Left)
  garden:             { h: 172, shadowW: 112, anim: 'sway',      glow: '#ffe680' },
  'wish-lantern':     { h: 188, shadowW: 56,  anim: 'sway-glow', glow: '#fff5b0' },
  'watering-can':     { h: 138, shadowW: 86,  anim: 'pour',      glow: '#8ce8ff' },

  // Zona de baile (Floor 1 Left)
  'dj-booth':         { h: 156, shadowW: 108, anim: 'beat',      glow: '#ff88d4' },
  'dance-pad':        { h: 122, shadowW: 118, anim: 'beat-glow', glow: '#78e8ff' },
  'drum-sofa':        { h: 146, shadowW: 108, anim: 'squish',    glow: '#ffd966' },
  'hamster-piano':    { h: 198, shadowW: 102, anim: 'beat',      glow: '#c298ff' },

  // Zona deliciosa (Floor 1 Right)
  blender:            { h: 168, shadowW: 88,  anim: 'blend',     glow: '#ff8ab8' },
  'puppy-fridge':     { h: 208, shadowW: 96,  anim: 'pop',       glow: '#9cf2ff' },
  'woofle-bar':       { h: 168, shadowW: 104, anim: 'pop',       glow: '#ffd880' },
  'glow-pops':        { h: 144, shadowW: 92,  anim: 'glow',      glow: '#fface8' },

  // Zona de juegos (Floor 1 Tail Tower)
  'bone-controller':  { h: 124, shadowW: 88,  anim: 'wiggle',    glow: '#ffe46b' },
  'world-portal':     { h: 198, shadowW: 86,  anim: 'glow',      glow: '#7ce8ff' },
  'dino-garage':      { h: 144, shadowW: 98,  anim: 'drive',     glow: '#b4ff78' },
  'paw-trophy':       { h: 166, shadowW: 72,  anim: 'sparkle',   glow: '#ffe878' },
};

export function getMinigameBadgePosition(prop) {
  if (!prop?.minigame) return null;
  if (prop.kind === 'fairy-tree') {
    return { x: prop.x, y: prop.y - 125 };
  }
  const cfg = PROP_VISUAL_CONFIG[prop.kind] || { h: 160 };
  const depthScale = getDepthScale(prop.floor, prop.y);
  const drawH = cfg.h * depthScale;
  return { x: prop.x, y: prop.y - drawH - 32 };
}

function drawMinigamePortalBadge(ctx, prop, x, y, time, zoom, drawObj) {
  if (!prop.minigame) return;
  const bob = Math.sin(time / 480 + x * 0.006) * 6;
  const by = y + bob;
  const zoomAdjust = zoom < 1.5 ? 1.12 : zoom < 2.6 ? 0.96 : 0.82;
  const r = 40 * zoomAdjust;

  ctx.save();
  const halo = ctx.createRadialGradient(x, by, r * 0.4, x, by, r * 1.6);
  halo.addColorStop(0, 'rgba(255, 232, 118, 0.62)');
  halo.addColorStop(1, 'rgba(255, 232, 118, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, by, r * 1.6 + Math.sin(time / 340) * 4, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createLinearGradient(x, by - r, x, by + r);
  grad.addColorStop(0, '#fff9c4');
  grad.addColorStop(1, '#ffd452');
  ctx.fillStyle = grad;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(x, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (prop.icon) drawObj(ctx, prop.icon, x, by, r * 1.35);
  ctx.restore();
}

export function drawProp3D(ctx, prop, time, state, drawObj, options = {}) {
  const { x, y, kind } = prop;
  const now = performance.now();
  const animUntil = state.propAnimations.get(prop.id) || 0;
  const activeProg = Math.max(0, (animUntil - now) / 1150);
  const phys = state.physics;
  const depthScale = options.scaleOverride ?? getDepthScale(prop.floor, y);

  // Special case: Real 3D Treehouse in the Garden (built into casa-doozie-3d.jpg)!
  // Soft cozy lantern glow inside the doorway (no rough 2D vector stick swing!).
  if (kind === 'fairy-tree') {
    const doorX = x;
    const doorY = y;
    const lit = now < (phys?.treehouseLightUntil || 0) || activeProg > 0;
    if (lit) {
      ctx.save();
      const g = ctx.createRadialGradient(doorX, doorY, 8, doorX, doorY, 130);
      g.addColorStop(0, 'rgba(255, 248, 182, 0.90)');
      g.addColorStop(0.45, 'rgba(255, 218, 128, 0.45)');
      g.addColorStop(1, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(doorX, doorY, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (prop.minigame) {
      drawMinigamePortalBadge(ctx, prop, doorX, doorY - 125, time, state.camera?.zoom ?? 2, drawObj);
    }
    return;
  }

  const cfg = PROP_VISUAL_CONFIG[kind] || { h: 160, shadowW: 84, anim: 'pop', glow: '#ffe680' };
  const img = getPropSprite(kind);
  const isDancing = now < (state.danceUntil || 0);
  const isSkating = kind === 'craft-skateboard' && now < (state.skateAnimUntil || 0);
  const isDriving = kind === 'dino-garage' && now < (phys?.dinoDriveUntil || 0);

  // Compute natural organic motion per prop type
  let offsetX = 0;
  let offsetY = 0;
  let rot = 0;
  let scaleX = 1;
  let scaleY = 1;

  if (cfg.anim === 'float') {
    offsetY = Math.sin(time / 680) * 10 - (activeProg > 0 ? Math.sin(activeProg * Math.PI) * 30 : 0);
  } else if (cfg.anim === 'squish') {
    const sq = kind === 'doozie-sofa' ? (phys?.springs['sofa-bounce']?.val || 0) : 0;
    const pulse = activeProg > 0 ? Math.sin(activeProg * Math.PI * 3) * 0.1 : 0;
    scaleX = 1 + sq * 0.1 + pulse;
    scaleY = 1 - sq * 0.14 - pulse * 0.85;
  } else if (cfg.anim === 'sway' || cfg.anim === 'sway-glow') {
    rot = Math.sin(time / (activeProg > 0 ? 150 : 950) + x * 0.01) * (activeProg > 0 ? 0.08 : 0.025);
    if (activeProg > 0) {
      scaleY = 1 + Math.sin(activeProg * Math.PI * 2) * 0.07;
      scaleX = 1 - Math.sin(activeProg * Math.PI * 2) * 0.04;
    }
  } else if (cfg.anim === 'pour') {
    const pouring = now < (state.ix?.wateringUntil || 0);
    const pourAmt = pouring ? Math.min(1, (state.ix.wateringUntil - now) / 500) : Math.sin(activeProg * Math.PI);
    rot = (pouring || activeProg > 0) ? -0.44 * pourAmt : Math.sin(time / 1400) * 0.018;
    offsetY = (pouring || activeProg > 0) ? -pourAmt * 30 : 0;
  } else if (cfg.anim === 'skate' && (state.ix?.skateRide || isSkating || activeProg > 0)) {
    const ride = state.ix?.skateRide;
    if (ride) {
      offsetX = Math.sin(ride.prog * Math.PI * 2) * 225 * ride.dir;
      const flipWindow = Math.max(0, 1 - Math.abs(ride.prog - 0.5) * 4);
      offsetY = -Math.abs(Math.sin(ride.prog * Math.PI * 2)) * 22 - flipWindow * 62;
      rot = flipWindow > 0 ? (ride.prog - 0.25) * Math.PI * 4 * ride.dir : Math.cos(ride.prog * Math.PI * 2) * 0.1;
    } else {
      offsetX = Math.sin(time / 160) * 34;
      rot = Math.cos(time / 160) * 0.08;
      offsetY = -Math.abs(Math.sin(time / 160)) * 12;
    }
  } else if (cfg.anim === 'drive' && (isDriving || activeProg > 0)) {
    offsetX = Math.sin(time / 180) * 32;
    offsetY = -Math.abs(Math.sin(time / 90)) * 6;
  } else if (cfg.anim === 'blend' && activeProg > 0) {
    offsetX = Math.sin(time / 45) * 6 * activeProg;
    scaleY = 1 + Math.sin(time / 70) * 0.04 * activeProg;
  } else if ((cfg.anim === 'beat' || cfg.anim === 'beat-glow') && (isDancing || activeProg > 0)) {
    const beat = Math.abs(Math.sin(time / 135));
    scaleX = 1 + beat * 0.06;
    scaleY = 1 - beat * 0.045;
  } else if (cfg.anim === 'hop' && activeProg > 0) {
    offsetY = -Math.abs(Math.sin(activeProg * Math.PI * 3)) * 22;
  } else if (cfg.anim === 'wiggle' && activeProg > 0) {
    rot = Math.sin(activeProg * Math.PI * 4) * 0.1;
  }

  // Extra lively spring motion for fridge & wardrobe doors!
  if (kind === 'puppy-fridge') {
    const fr = phys?.springs['fridge-door']?.val || 0;
    scaleX *= 1 + fr * 0.08;
    rot += fr * 0.07;
  } else if (kind === 'wardrobe') {
    const wd = phys?.springs['wardrobe-doors']?.val || 0;
    scaleX *= 1 + wd * 0.09;
    scaleY *= 1 - wd * 0.05;
  }

  // Universal gentle joyful squash-pop on tap
  if (activeProg > 0 && cfg.anim !== 'squish' && cfg.anim !== 'beat') {
    const pop = Math.sin(activeProg * Math.PI * 2) * 0.06;
    scaleX *= 1 + pop;
    scaleY *= 1 + pop;
  }

  const drawH = cfg.h * depthScale;
  const drawW = imgReady(img) ? (drawH * img.naturalWidth) / img.naturalHeight : drawH;

  // Soft grounded ambient occlusion shadow directly beneath the 3D toy
  const shadowScale = Math.max(0.65, 1 - Math.abs(offsetY) / 140);
  ctx.save();
  ctx.fillStyle = prop.roomId === 'puppy-patch' ? 'rgba(42, 86, 30, 0.24)' : 'rgba(58, 42, 54, 0.20)';
  ctx.beginPath();
  ctx.ellipse(x + offsetX, y + 6, cfg.shadowW * depthScale * shadowScale, 15 * depthScale * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = prop.roomId === 'puppy-patch' ? 'rgba(42, 86, 30, 0.12)' : 'rgba(58, 42, 54, 0.11)';
  ctx.beginPath();
  ctx.ellipse(x + offsetX, y + 5, cfg.shadowW * 0.65 * depthScale * shadowScale, 9 * depthScale * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Soft warm ambient halo when glowing or tapped
  const wantsGlow = activeProg > 0
    || cfg.anim === 'glow'
    || cfg.anim === 'sway-glow'
    || (cfg.anim === 'beat-glow' && isDancing)
    || (kind === 'wish-lantern' && now < (state.glowCruiseUntil || 0));
  if (wantsGlow) {
    ctx.save();
    const glowR = Math.max(drawW, drawH) * (activeProg > 0 ? 0.85 : 0.62);
    const gx = x + offsetX;
    const gy = y + offsetY - drawH * 0.52;
    const g = ctx.createRadialGradient(gx, gy, glowR * 0.12, gx, gy, glowR);
    g.addColorStop(0, activeProg > 0 ? `${cfg.glow}99` : `${cfg.glow}42`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(gx, gy, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw cohesive studio 3D plush toy sprite!
  ctx.save();
  ctx.translate(x + offsetX, y + offsetY);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  if (imgReady(img)) {
    ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  }
  ctx.restore();

  // Bespoke per-object visual FX anchored directly onto the prop!
  drawFloorPropCustomFX(ctx, prop, time, state, drawObj, { drawH, drawW, offsetX, offsetY });

  // Subtle golden play badge ONLY on minigame portals (Cremita's Blender & Perricaja's Craft Buffet)
  if (prop.minigame) {
    drawMinigamePortalBadge(ctx, prop, x, y - drawH - 32, time, state.camera?.zoom ?? 2, drawObj);
  }
}

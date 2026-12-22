import { asset } from './audio.js?v=20261221-sfx3';
import {
  drawBubblePortholeFish,
  drawHamsterPupSprite,
  drawInteractiveButterfly,
  drawPuppyBee,
  drawPuppyPatchGlowCruise,
  drawSeaquette,
  HAMSTER_PUPS_META,
} from './critters.js';
import {
  ALL_PROPS,
  ELEVATOR_SHAFT,
  ELEVATOR_X,
  EXTERIOR_PROPS,
  FLOORS,
  GARDEN_MUSHROOMS,
  getDepthScale,
  HOUSE_DOORWAYS,
  HOUSE_ROOMS,
  LIVING_WORLD_ATLAS,
  WALL_PROPS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './dollhouseWorld.js';
import { drawProp3D } from './propRenderer.js';
import {
  drawExteriorCustomFX,
  drawRoomAtmosphereOverlays,
  drawWallPropCustomFX,
  drawWorldInteractionsForeground,
  drawWorldInteractionsMidground,
} from './houseInteractions.js';
import { drawWorldPhysicsForeground } from './worldPhysics.js';

function loadImage(src) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

const UHD_VER = '20261221-rig4';
const uhdAsset = (p) => `./assets/${p}?v=${UHD_VER}`;

const houseCutawayImg = loadImage(uhdAsset('decoracion/casa-doozie-3d.jpg'));
// True 4032x2268 UHD 3x2 tile grid for razor-sharp room-zoom detail across the exterior, garden, and house shell
const HOUSE_TILE_COLS = 3;
const HOUSE_TILE_ROWS = 2;
const houseUhdTiles = [];
for (let r = 0; r < HOUSE_TILE_ROWS; r++) {
  for (let c = 0; c < HOUSE_TILE_COLS; c++) {
    houseUhdTiles.push({
      c,
      r,
      img: loadImage(uhdAsset(`decoracion/casa-tiles/tile_c${c}_r${r}.jpg`)),
    });
  }
}

function drawHouseCutawayBase(ctx) {
  if (imgReady(houseCutawayImg)) {
    ctx.drawImage(houseCutawayImg, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  } else {
    ctx.fillStyle = '#bfeaff';
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }
  const tileW = WORLD_WIDTH / HOUSE_TILE_COLS;
  const tileH = WORLD_HEIGHT / HOUSE_TILE_ROWS;
  for (const t of houseUhdTiles) {
    if (!imgReady(t.img)) continue;
    const padX = t.c < HOUSE_TILE_COLS - 1 ? 0.75 : 0;
    const padY = t.r < HOUSE_TILE_ROWS - 1 ? 0.75 : 0;
    ctx.drawImage(t.img, t.c * tileW, t.r * tileH, tileW + padX, tileH + padY);
  }
}
const elevatorCabinImg = loadImage(asset('decoracion/elevator-cabin.png'));
const doorwayArchImg = loadImage(asset('decoracion/doorway-arch.png'));
const rayosImg = loadImage(asset('decoracion/rayos-magicos.png'));

const exterior3dNames = [
  'gumball', 'flower-purple', 'flower-orange', 'flower-striped',
  'mush-orange', 'mush-purple', 'mush-pink', 'mush-tiny',
];
const exterior3dImgs = Object.fromEntries(
  exterior3dNames.map((n) => [n, loadImage(uhdAsset(`decoracion/exterior3d/${n}.png`))]),
);
const puggieWalkSheet = loadImage(asset('personajes/puggie-walk.png'));
const doozieRigImg = loadImage(uhdAsset('personajes/doozie-rig-v2.png'));
const musicanRigImg = loadImage(asset('personajes/musican-rig.png'));
const crutonRigImg = loadImage(asset('personajes/cruton-rig.png'));

// 4-frame animated 3D sprite sheets for NPCs!
const npcAnimNames = ['cremita', 'perricaja', 'ensueno', 'brillo-de-mar', 'hada-canina', 'pixelin'];
const npcAnimSheets = Object.fromEntries(
  npcAnimNames.map((name) => [name, loadImage(asset(`personajes/${name}-anim.png`))]),
);

export const roomBackdrops = Object.fromEntries(
  HOUSE_ROOMS.filter((r) => r.backdrop).map((r) => [r.id, loadImage(asset(`habitaciones/${r.backdrop}`))]),
);
roomBackdrops['puppy-patch'] = loadImage(asset('habitaciones/puppy-patch.jpg'));

const characterNames = [
  'doozie', 'puggie', 'cremita', 'perricaja', 'ensueno',
  'brillo-de-mar', 'musican', 'pixelin', 'hada-canina', 'cruton',
];
export const characterImages = Object.fromEntries(
  characterNames.map((name) => [name, loadImage(asset(`personajes/${name}.png`))]),
);

const objectImages = new Map();
function objectImage(name) {
  if (!objectImages.has(name)) objectImages.set(name, loadImage(asset(`objetos/${name}.png`)));
  return objectImages.get(name);
}

export function imgReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

export function drawObj(ctx, name, x, y, size) {
  const img = objectImage(name);
  if (!imgReady(img)) return;
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
}

function drawFlower(ctx, x, y, size, color) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * size * 0.62, y + Math.sin(a) * size * 0.62, size * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffe05d';
  ctx.beginPath();
  ctx.arc(x, y, size * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Trace exact ergonomic curved wall cavity matching casa-doozie-3d.jpg (no sticking rectangular corners!)
function traceCavityPath(ctx, c) {
  ctx.beginPath();
  if (c.kind === 'arch-left') {
    ctx.moveTo(c.xLeftBottom, c.bottom);
    ctx.quadraticCurveTo(c.xCtrl, c.yCtrl, c.xLeftTop, c.top);
    ctx.lineTo(c.xPlaque, c.top);
    ctx.quadraticCurveTo(c.xPlaque + 40, c.yPlaque - 10, c.xRight, c.yPlaque);
    ctx.lineTo(c.xRight, c.bottom);
    ctx.closePath();
    return { left: c.xCtrl, top: c.top, right: c.xRight, bottom: c.bottom };
  }
  if (c.kind === 'arch-right') {
    ctx.moveTo(c.xRightBottom, c.bottom);
    ctx.quadraticCurveTo(c.xCtrl, c.yCtrl, c.xRightTop, c.top);
    ctx.lineTo(c.xPlaque, c.top);
    ctx.quadraticCurveTo(c.xPlaque - 40, c.yPlaque - 10, c.xLeft, c.yPlaque);
    ctx.lineTo(c.xLeft, c.bottom);
    ctx.closePath();
    return { left: c.xLeft, top: c.top, right: c.xCtrl, bottom: c.bottom };
  }
  if (c.kind === 'slope-left') {
    ctx.moveTo(c.xLeftBottom, c.bottom);
    ctx.quadraticCurveTo(c.xCtrl, c.yCtrl, c.xLeftTop, c.top);
    ctx.lineTo(c.xRight, c.top);
    ctx.lineTo(c.xRight, c.bottom);
    ctx.closePath();
    return { left: c.xLeftBottom, top: c.top, right: c.xRight, bottom: c.bottom };
  }
  if (c.kind === 'slope-right') {
    ctx.moveTo(c.xRightBottom, c.bottom);
    ctx.quadraticCurveTo(c.xCtrl, c.yCtrl, c.xRightTop, c.top);
    ctx.lineTo(c.xLeft, c.top);
    ctx.lineTo(c.xLeft, c.bottom);
    ctx.closePath();
    return { left: c.xLeft, top: c.top, right: c.xRightBottom, bottom: c.bottom };
  }
  // Standard straight-walled lower interior room
  ctx.roundRect(c.left, c.top, c.right - c.left, c.bottom - c.top, c.radius || 12);
  return { left: c.left, top: c.top, right: c.right, bottom: c.bottom };
}

function drawRoomHDPlates(ctx) {
  for (const room of HOUSE_ROOMS) {
    if (!room.cavity || !room.backdrop) continue;
    const img = roomBackdrops[room.id];
    if (!imgReady(img)) continue;

    ctx.save();
    const box = traceCavityPath(ctx, room.cavity);
    ctx.clip();

    const w = box.right - box.left;
    const h = box.bottom - box.top;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = sh * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = sw / boxRatio;
      sy = img.naturalHeight - sh;
    }

    ctx.drawImage(img, sx, sy, sw, sh, box.left, box.top, w, h);

    // Subtle recessed 3D dollhouse interior rim shadow so walls look naturally carved into the house
    const topShadow = ctx.createLinearGradient(box.left, box.top, box.left, box.top + 56);
    topShadow.addColorStop(0, 'rgba(65, 40, 52, 0.22)');
    topShadow.addColorStop(1, 'rgba(65, 40, 52, 0)');
    ctx.fillStyle = topShadow;
    ctx.fillRect(box.left, box.top, w, 56);

    const sideW = 34;
    const leftShadow = ctx.createLinearGradient(box.left, box.top, box.left + sideW, box.top);
    leftShadow.addColorStop(0, 'rgba(65, 40, 52, 0.14)');
    leftShadow.addColorStop(1, 'rgba(65, 40, 52, 0)');
    ctx.fillStyle = leftShadow;
    ctx.fillRect(box.left, box.top, sideW, h);

    const rightShadow = ctx.createLinearGradient(box.right, box.top, box.right - sideW, box.top);
    rightShadow.addColorStop(0, 'rgba(65, 40, 52, 0.14)');
    rightShadow.addColorStop(1, 'rgba(65, 40, 52, 0)');
    ctx.fillStyle = rightShadow;
    ctx.fillRect(box.right - sideW, box.top, sideW, h);

    ctx.restore();
  }
}

function drawAmbientHouseLife(ctx, time, state) {
  const isDancing = performance.now() < state.danceUntil;

  // Rainbow sparkles across the sky
  for (let i = 0; i < 12; i++) {
    const a = Math.PI * (0.15 + (i / 11) * 0.7);
    const rx = 2880 - Math.cos(a) * 2070;
    const ry = 2655 - Math.sin(a) * 1725;
    const alpha = 0.22 + 0.65 * Math.abs(Math.sin(time / 820 + i * 1.1));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rx, ry, 10 + (i % 3) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Disco spotlights inside Boogie Zone when dancing
  if (isDancing) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(1554, 2374, 1006, 634);
    ctx.clip();
    const beamColors = ['rgba(255,228,107,0.34)', 'rgba(117,232,255,0.32)', 'rgba(255,128,192,0.34)'];
    for (let i = 0; i < 3; i++) {
      const sweep = Math.sin(time / 280 + i * 2) * 165;
      ctx.fillStyle = beamColors[i];
      ctx.beginPath();
      ctx.moveTo(2055, 2374);
      ctx.lineTo(1590 + i * 340 + sweep, 3008);
      ctx.lineTo(1820 + i * 340 + sweep, 3008);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Rising bubbles in Bubble Zone porthole (2F Right) + underwater fish!
  if (state.critters) {
    drawBubblePortholeFish(ctx, state.critters, time);
  }
  for (let i = 0; i < 5; i++) {
    const by = 2020 - ((time / 18 + i * 52) % 200);
    const bx = 3600 + i * 44 + Math.sin(time / 580 + i) * 10;
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bx, by, 10 + (i % 2) * 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Glow Cruise dreamy night lanterns & fireflies in Puppy Patch (Ep. 5!)
  if (state.critters) {
    drawPuppyPatchGlowCruise(ctx, state.critters, time, performance.now() < state.glowCruiseUntil);
  }
}

// ===== SCULPTED 3D CLAY ARCHED DOORWAYS CONNECTING ADJACENT ROOMS =====
function drawFloorDoorwaysBack(ctx, time) {
  for (const d of HOUSE_DOORWAYS) {
    const hw = d.width / 2;
    const archR = Math.min(hw, 64);

    ctx.save();
    // Soft floor threshold bridge blending cleanly across the wall gap
    const floorGrad = ctx.createLinearGradient(d.x - hw - 16, d.bottomY, d.x + hw + 16, d.bottomY);
    floorGrad.addColorStop(0, 'rgba(255, 240, 245, 0)');
    floorGrad.addColorStop(0.25, d.floorColor);
    floorGrad.addColorStop(0.75, d.floorColor);
    floorGrad.addColorStop(1, 'rgba(255, 240, 245, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(d.x - hw - 16, d.bottomY - 46, d.width + 32, 48);

    // Warm softly recessed interior tunnel shadow behind walking characters
    const tunnelGrad = ctx.createLinearGradient(d.x, d.topY, d.x, d.bottomY);
    tunnelGrad.addColorStop(0, 'rgba(130, 82, 118, 0.32)');
    tunnelGrad.addColorStop(0.45, 'rgba(255, 232, 215, 0.24)');
    tunnelGrad.addColorStop(1, 'rgba(255, 240, 235, 0.08)');
    ctx.fillStyle = tunnelGrad;
    ctx.beginPath();
    ctx.moveTo(d.x - hw + 8, d.bottomY);
    ctx.lineTo(d.x - hw + 8, d.topY + archR);
    ctx.quadraticCurveTo(d.x - hw + 8, d.topY + 8, d.x, d.topY + 8);
    ctx.quadraticCurveTo(d.x + hw - 8, d.topY + 8, d.x + hw - 8, d.topY + archR);
    ctx.lineTo(d.x + hw - 8, d.bottomY);
    ctx.closePath();
    ctx.fill();

    // Gentle warm overhead doorway ambient glow
    const pulse = 0.5 + 0.5 * Math.sin(time / 750 + d.x * 0.005);
    const glow = ctx.createRadialGradient(d.x, d.topY + 42, 4, d.x, d.topY + 42, 54);
    glow.addColorStop(0, `rgba(255, 248, 200, ${0.38 + pulse * 0.24})`);
    glow.addColorStop(1, 'rgba(255, 248, 200, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(d.x, d.topY + 42, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

// Sculpted 3D clay archway frame drawn cleanly IN FRONT so Doozie & Puggie visibly walk THROUGH real 3D arches!
function drawFloorDoorwaysFront(ctx) {
  for (const d of HOUSE_DOORWAYS) {
    const h = d.bottomY - d.topY + 26;
    const w = d.width + 58;
    if (imgReady(doorwayArchImg)) {
      ctx.save();
      ctx.drawImage(doorwayArchImg, d.x - w / 2, d.bottomY - h + 6, w, h);
      ctx.restore();
    }
  }
}

// ===== INTERACTIVE WALL OBJECTS: LIVE ANIMATIONS & SUBTLE DISCOVERY HINTS =====
function drawDiscoverySparkle(ctx, x, y, icon, time, activeProg, zoom, { compact = false } = {}) {
  // While the wall/exterior surprise animation is playing, keep the center clear so the child enjoys the full effect!
  if (activeProg > 0.15) return;
  const pulse = 0.5 + 0.5 * Math.sin(time / 480 + x * 0.008 + y * 0.006);
  const baseR = compact ? 20 : 27;
  const zoomAdjust = zoom < 1.5 ? 1.35 : zoom < 2.8 ? 1.0 : 0.8;
  const r = baseR * zoomAdjust;

  ctx.save();
  ctx.globalAlpha = compact ? 0.86 : 0.92;
  // Soft pulsing sparkle halo so a 4-year-old knows it's tappable!
  ctx.fillStyle = `rgba(255, 255, 255, ${0.22 + pulse * 0.28})`;
  ctx.beginPath();
  ctx.arc(x, y, r + 8 + pulse * 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.strokeStyle = '#f4a8c4';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (icon) drawObj(ctx, icon, x, y, r * 1.35);
  ctx.restore();
}

function drawWallPropsEffects(ctx, time, state) {
  const now = performance.now();

  for (const wp of WALL_PROPS) {
    if (drawWallPropCustomFX(ctx, wp, time, state, drawObj)) continue;
    const until = state.wallAnimations?.get(wp.id) || 0;
    const activeProg = Math.max(0, (until - now) / 3600);
    const active = activeProg > 0;

    ctx.save();
    if (wp.kind === 'wall-popsicle-lamps') {
      const lit = active || state.wallToggles?.get(wp.id);
      if (lit) {
        const colors = ['rgba(122, 224, 255, 0.34)', 'rgba(255, 134, 178, 0.34)', 'rgba(255, 218, 92, 0.34)', 'rgba(148, 240, 180, 0.34)'];
        const xs = [1960, 2124, 2288, 2450];
        xs.forEach((lx, i) => {
          const glow = 0.72 + 0.28 * Math.sin(time / 220 + i * 1.4);
          ctx.fillStyle = colors[i];
          ctx.globalAlpha = glow;
          ctx.beginPath();
          ctx.moveTo(lx - 14, 1068);
          ctx.lineTo(lx - 86, 1390);
          ctx.lineTo(lx + 86, 1390);
          ctx.lineTo(lx + 14, 1068);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.arc(lx, 1030, 44, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    } else if (wp.kind === 'wall-rainbow-mural' && active) {
      const waveX = 1910 + (1 - activeProg) * 620;
      const grad = ctx.createRadialGradient(waveX, 1185, 16, waveX, 1185, 165);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.78)');
      grad.addColorStop(0.5, 'rgba(255, 224, 128, 0.35)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(waveX, 1185, 165, 0, Math.PI * 2);
      ctx.fill();
    } else if (wp.kind === 'wall-glowing-moon') {
      const lit = active || state.wallToggles?.get(wp.id);
      if (lit) {
        const pulse = 84 + Math.sin(time / 340) * 14;
        const grad = ctx.createRadialGradient(wp.x, wp.y, 12, wp.x, wp.y, pulse);
        grad.addColorStop(0, 'rgba(255, 246, 170, 0.65)');
        grad.addColorStop(1, 'rgba(255, 232, 140, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (wp.kind === 'wall-dream-stars' && active) {
      // Soft 4-point twinkling starlight flares (no flat yellow circles!)
      const pts = [[3315, 1055], [3410, 1130], [3470, 1045], [3725, 1155], [3805, 1068]];
      pts.forEach(([sx, sy], i) => {
        const pulse = 0.55 + 0.45 * Math.sin(time / 160 + i * 1.3);
        const r = 24 + pulse * 18;
        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
        g.addColorStop(0, `rgba(255, 252, 210, ${0.85 * pulse})`);
        g.addColorStop(0.5, `rgba(255, 232, 148, ${0.35 * pulse})`);
        g.addColorStop(1, 'rgba(255, 232, 148, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
        // Delicate 4-point star flare
        ctx.fillStyle = `rgba(255, 255, 240, ${0.9 * pulse})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy, r * 0.72, 2.8, 0, 0, Math.PI * 2);
        ctx.ellipse(sx, sy, 2.8, r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (wp.kind === 'wall-giant-crayons' && active) {
      // Soft luminous pastel mist plumes rising gently from each crayon tip
      const cols = ['#ff7498', '#ffa64d', '#ffe259', '#6ee09c', '#6bc6ff'];
      cols.forEach((c, i) => {
        const cx = 1618 + i * 54;
        const rise = ((time / 7 + i * 28) % 85);
        const alpha = Math.sin((rise / 85) * Math.PI) * 0.58 * activeProg;
        const g = ctx.createRadialGradient(cx, 1872 - rise, 4, cx, 1872 - rise, 34);
        g.addColorStop(0, c);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, 1872 - rise, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    } else if (wp.kind === 'wall-ribbon-spools' && active) {
      // Silky 3D-lit satin sheen & floating shimmering bow sparkles cascading from the real wooden spools (no flat MS-Paint lines!)
      const spools = [
        { x: 2334, y: 1848, hi: '#ffd4e6', mid: '#ff82b2' },
        { x: 2442, y: 1848, hi: '#fff4b8', mid: '#ffd24d' },
        { x: 2334, y: 1974, hi: '#ccf4ff', mid: '#5cc8ee' },
        { x: 2442, y: 1974, hi: '#ead6ff', mid: '#b680f5' },
      ];
      spools.forEach((sp, i) => {
        // Soft silky rotating sheen halo over the real 3D fabric spool
        const sheen = 0.45 + 0.55 * Math.abs(Math.sin(time / 180 + i * 0.9));
        const g = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, 46);
        g.addColorStop(0, `rgba(255, 255, 255, ${0.55 * sheen * activeProg})`);
        g.addColorStop(0.6, `${sp.mid}33`);
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 46, 0, Math.PI * 2);
        ctx.fill();

        // Floating silky translucent satin flutter petals drifting gracefully beneath each spool
        for (let k = 0; k < 3; k++) {
          const prog = ((time / 950 + i * 0.27 + k * 0.33) % 1);
          const rx = sp.x + Math.sin(prog * Math.PI * 2.5 + i) * 24;
          const ry = sp.y + 26 + prog * 110;
          const fade = Math.sin(prog * Math.PI) * activeProg;
          ctx.save();
          ctx.translate(rx, ry);
          ctx.rotate(Math.sin(time / 220 + i + k) * 0.55);
          ctx.globalAlpha = fade * 0.85;
          const rg = ctx.createLinearGradient(-12, -5, 12, 5);
          rg.addColorStop(0, sp.mid);
          rg.addColorStop(0.5, sp.hi);
          rg.addColorStop(1, sp.mid);
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.roundRect(-12, -4.5, 24, 9, 4.5);
          ctx.fill();
          ctx.restore();
        }
      });
    } else if (wp.kind === 'wall-porthole' && active) {
      const grad = ctx.createRadialGradient(wp.x, wp.y, 18, wp.x, wp.y, 132);
      grad.addColorStop(0, 'rgba(160, 252, 255, 0.52)');
      grad.addColorStop(1, 'rgba(110, 224, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, 132, 0, Math.PI * 2);
      ctx.fill();
    } else if (wp.kind === 'wall-shell-sconce') {
      const lit = active || state.wallToggles?.get(wp.id);
      if (lit) {
        const r = 64 + Math.sin(time / 300) * 10;
        const grad = ctx.createRadialGradient(wp.x, wp.y, 8, wp.x, wp.y, r);
        grad.addColorStop(0, 'rgba(255, 245, 200, 0.72)');
        grad.addColorStop(0.6, 'rgba(255, 198, 232, 0.36)');
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (wp.kind === 'wall-neon-notes' && (active || now < state.danceUntil)) {
      const cols = ['#6beeff', '#ff70c2', '#ffe05d', '#6beeff', '#ff70c2'];
      for (let i = 0; i < 5; i++) {
        const nx = 1740 + i * 155;
        const ny = 2595 + Math.sin(time / 140 + i * 1.2) * 14;
        const r = 68 + Math.abs(Math.sin(time / 120 + i)) * 24;
        const g = ctx.createRadialGradient(nx, ny, 4, nx, ny, r);
        g.addColorStop(0, `${cols[i]}aa`);
        g.addColorStop(0.55, `${cols[i]}38`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (wp.kind === 'wall-hanging-drums' && active) {
      [wp.x, wp.altX].forEach((dx, i) => {
        const r = 48 + Math.abs(Math.sin(time / 95 + i)) * 28;
        const g = ctx.createRadialGradient(dx, wp.y + 12, 8, dx, wp.y + 12, r);
        g.addColorStop(0, i === 0 ? 'rgba(255, 198, 128, 0.55)' : 'rgba(202, 150, 255, 0.55)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(dx, wp.y + 12, r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (wp.kind === 'wall-kitchen-window') {
      // Cute sky surprise peeking in Cremita's round kitchen window!
      const skyIdx = (state.kitchenWindowMode || 0) % 3;
      if (active || skyIdx > 0) {
        ctx.beginPath();
        ctx.arc(wp.x, wp.y, 90, 0, Math.PI * 2);
        ctx.clip();
        if (skyIdx === 1) {
          drawObj(ctx, 'sol', wp.x - 24, wp.y - 20 + Math.sin(time / 480) * 6, 78);
        } else if (skyIdx === 2) {
          drawObj(ctx, 'arcoiris', wp.x, wp.y + 6, 118);
        } else if (active) {
          drawObj(ctx, 'corazon', wp.x, wp.y - 6, 68);
        }
      }
    } else if (wp.kind === 'wall-sprinkle-jars' && active) {
      const cols = ['#ff74a4', '#ffe05d', '#6ee09c', '#6bc6ff', '#c592ff'];
      for (let i = 0; i < 12; i++) {
        const baseX = i < 6 ? wp.x : wp.altX;
        const sx = baseX - 55 + (i % 6) * 22;
        const sy = wp.y + 20 + ((time / 3 + i * 38) % 165);
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.roundRect(sx, sy, 12, 6, 3);
        ctx.fill();
      }
    } else if (wp.kind === 'wall-game-neon' && active) {
      const cols = ['#ff6ec7', '#6beeff', '#ffe05d', '#86f29e'];
      for (let i = 0; i < 6; i++) {
        const gx = 4470 + i * 94;
        const gy = 2595 + (i % 2) * 48;
        const r = 56 + Math.abs(Math.sin(time / 110 + i)) * 20;
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, r);
        g.addColorStop(0, `${cols[i % cols.length]}aa`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (wp.kind === 'wall-fairy-lights') {
      const lit = active || state.wallToggles?.get(wp.id);
      if (lit) {
        const cols = ['#ff74a8', '#ffe259', '#67ecdf', '#b88eff', '#7ee389'];
        for (let i = 0; i < 10; i++) {
          const lx = 4412 + i * 65;
          const ly = 2445 + Math.sin(i * 0.9) * 14;
          const col = cols[(i + Math.floor(time / 240)) % cols.length];
          const r = 28 + Math.sin(time / 180 + i) * 7;
          const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
          g.addColorStop(0, '#ffffff');
          g.addColorStop(0.4, `${col}cc`);
          g.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }
}

// ===== CRISP 3D PLUSH ANIMATED EXTERIOR PARTS (ROOFTOP GUMBALL MACHINE, 3 GIANT FLOWERS, 4 BOUNCY MUSHROOMS!) =====
// Clean transparent studio-3D sprites rendered directly over the clean UHD base with natural grounded contact shadows.
function drawExteriorSprite(ctx, id, { x, y, w, h, rot = 0, scaleX = 1, scaleY = 1, anchorY = 0.5, shadowW = 0 }) {
  const img = exterior3dImgs[id];
  if (!imgReady(img)) return;
  ctx.save();
  if (shadowW > 0) {
    ctx.fillStyle = 'rgba(34, 72, 20, 0.26)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, shadowW * scaleX, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(24, 54, 14, 0.20)';
    ctx.beginPath();
    ctx.ellipse(x, y + 4, shadowW * 0.62 * scaleX, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(img, -w / 2, -h * anchorY, w, h);
  ctx.restore();
}

function drawLivingExteriorCutouts(ctx, time, state) {
  const springs = state.physics?.springs;

  // 1. Rooftop Gumball Machine — physically rattles, squashes & sparkles when dispensing candies!
  const gb = springs?.gumball?.val || 0;
  drawExteriorSprite(ctx, 'gumball', {
    x: 2880,
    y: 506,
    w: 252,
    h: 432,
    anchorY: 0.96,
    rot: gb * 0.14,
    scaleX: 1 - gb * 0.06,
    scaleY: 1 + gb * 0.07,
  });

  // 2. Giant Garden Flowers — crisp 3D plush heads pivoted right on their stem tips so they sway naturally!
  const fp = springs?.['flower-purple']?.val || 0;
  drawExteriorSprite(ctx, 'flower-purple', {
    x: 762,
    y: 1756,
    w: 446,
    h: 451,
    anchorY: 0.88,
    rot: Math.sin(time / 1450) * 0.045 + fp * 0.24,
    scaleX: 1 + Math.abs(fp) * 0.10,
    scaleY: 1 + Math.abs(fp) * 0.10,
  });

  const fo = springs?.['flower-orange']?.val || 0;
  drawExteriorSprite(ctx, 'flower-orange', {
    x: 1122,
    y: 2056,
    w: 376,
    h: 370,
    anchorY: 0.86,
    rot: Math.sin(time / 1320 + 1.4) * 0.05 + fo * 0.26,
    scaleX: 1 + Math.abs(fo) * 0.10,
    scaleY: 1 + Math.abs(fo) * 0.10,
  });

  const fs = springs?.['flower-striped']?.val || 0;
  drawExteriorSprite(ctx, 'flower-striped', {
    x: 590,
    y: 2425,
    w: 326,
    h: 332,
    anchorY: 0.72,
    rot: Math.sin(time / 1180 + 2.4) * 0.055 + fs * 0.36,
    scaleX: 1 + Math.abs(fs) * 0.12,
    scaleY: 1 + Math.abs(fs) * 0.12,
  });

  // Soft sunlit bloom pulse when any exterior flower or gumball machine is tapped!
  const glows = [
    { val: Math.abs(fp), x: 762, y: 1585, r: 225, col: 'rgba(210, 175, 255, 0.52)' },
    { val: Math.abs(fo), x: 1122, y: 1922, r: 195, col: 'rgba(255, 206, 130, 0.52)' },
    { val: Math.abs(fs), x: 590, y: 2352, r: 170, col: 'rgba(255, 170, 210, 0.52)' },
    { val: Math.abs(gb), x: 2880, y: 315, r: 165, col: 'rgba(255, 245, 165, 0.58)' },
  ];
  for (const t of glows) {
    if (t.val > 0.03) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.val * 1.3);
      const g = ctx.createRadialGradient(t.x, t.y, 14, t.x, t.y, t.r);
      g.addColorStop(0, t.col);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

const MUSHROOM_SIZES = {
  'mush-orange': { w: 228, h: 245, shadowW: 84 },
  'mush-purple': { w: 190, h: 205, shadowW: 70 },
  'mush-pink':   { w: 182, h: 195, shadowW: 66 },
  'mush-tiny':   { w: 150, h: 162, shadowW: 54 },
};

function drawLivingMushroom(ctx, mush, time, state) {
  const springs = state.physics?.springs;
  const s = springs?.[mush.id]?.val || 0;
  const scaleX = 1 - s * 0.22;
  const scaleY = 1 + s * 0.24;
  const now = performance.now();
  const active = Math.abs(s) > 0.04;
  const sz = MUSHROOM_SIZES[mush.id] || { w: 190, h: 205, shadowW: 70 };

  // Soft bioluminescent forest glow behind mushroom when bouncing!
  if (active) {
    ctx.save();
    const g = ctx.createRadialGradient(mush.x, mush.hitY, 10, mush.x, mush.hitY, 140);
    g.addColorStop(0, `${mush.sporeColor}aa`);
    g.addColorStop(0.55, `${mush.sporeColor}44`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mush.x, mush.hitY, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cute shy Hamster Pup peeking right behind the giant orange mushroom cap when tapped!
  if (mush.peekHamster && now < (state.physics?.mushPeekUntil || 0) && state.physics?.mushPeekId === mush.id) {
    const rem = (state.physics.mushPeekUntil - now) / 2600;
    const pop = Math.sin(Math.min(1, rem * 4) * Math.PI * 0.5) * Math.sin(Math.min(1, (1 - rem) * 5) * Math.PI * 0.5);
    drawHamsterPupSprite(ctx, mush.x + 22, mush.hitY - 26 - pop * 48, HAMSTER_PUPS_META[1], 1.15, time, { happy: true, facing: -1 });
  }

  drawExteriorSprite(ctx, mush.id, {
    x: mush.x,
    y: mush.y,
    w: sz.w,
    h: sz.h,
    anchorY: 0.96,
    scaleX,
    scaleY,
    shadowW: sz.shadowW,
  });
}

// ===== INTERACTIVE EXTERIOR HOUSE DECORATIONS: LIVE MAGIC & DISCOVERY HINTS =====
function drawExteriorEffects(ctx, time, state) {
  const now = performance.now();

  for (const ep of EXTERIOR_PROPS) {
    if (drawExteriorCustomFX(ctx, ep, time, state, drawObj)) continue;
    const until = state.exteriorAnimations?.get(ep.id) || 0;
    const activeProg = Math.max(0, (until - now) / 3800);
    const active = activeProg > 0;

    ctx.save();
    if (ep.kind === 'ext-gumball-machine' && active) {
      // Glowing candy chute sparkle (actual rolling physics gumballs render in worldPhysicsForeground!)
      const g = ctx.createRadialGradient(2880, 444, 6, 2880, 444, 72);
      g.addColorStop(0, 'rgba(255, 248, 175, 0.85)');
      g.addColorStop(1, 'rgba(255, 160, 210, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(2880, 444, 72, 0, Math.PI * 2); ctx.fill();
    } else if (ep.kind === 'ext-house-face' && active) {
      // Soft 3D-integrated joyful house face shimmer: warm radial blush glow + twinkling starlight eye sparkles (no crude flat ovals!)
      const pulse = 0.65 + 0.35 * Math.sin(time / 140);
      // Warm sunlit aura around the sculpted doghouse medallion
      const aura = ctx.createRadialGradient(2880, 845, 45, 2880, 845, 340);
      aura.addColorStop(0, `rgba(255, 244, 172, ${0.42 * activeProg * pulse})`);
      aura.addColorStop(0.55, `rgba(255, 178, 212, ${0.24 * activeProg})`);
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(2880, 845, 340, 0, Math.PI * 2);
      ctx.fill();

      // Soft feathered rosy cheek blush seamlessly blended over the 3D plush cheeks
      for (const cx of [2702, 3058]) {
        const blush = ctx.createRadialGradient(cx, 875, 6, cx, 875, 66);
        blush.addColorStop(0, `rgba(255, 118, 162, ${0.52 * activeProg})`);
        blush.addColorStop(1, 'rgba(255, 118, 162, 0)');
        ctx.fillStyle = blush;
        ctx.beginPath();
        ctx.arc(cx, 875, 66, 0, Math.PI * 2);
        ctx.fill();
      }

      // Adorable twinkling starlight glints sparkling in both eyes!
      const eyePts = [[2736, 766], [3024, 766]];
      eyePts.forEach(([ex, ey], i) => {
        const sp = 14 + Math.abs(Math.sin(time / 130 + i)) * 14;
        ctx.fillStyle = `rgba(255, 255, 245, ${0.95 * activeProg})`;
        ctx.beginPath();
        ctx.ellipse(ex, ey, sp, 4.2, 0, 0, Math.PI * 2);
        ctx.ellipse(ex, ey, 4.2, sp, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (ep.kind === 'ext-collar-bone' && active) {
      const r = 135 + Math.sin(time / 110) * 20;
      const grad = ctx.createRadialGradient(ep.x, ep.y, 18, ep.x, ep.y, r);
      grad.addColorStop(0, 'rgba(255, 245, 145, 0.78)');
      grad.addColorStop(1, 'rgba(255, 224, 96, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, r, 0, Math.PI * 2);
      ctx.fill();
    } else if ((ep.kind === 'ext-left-ear' || ep.kind === 'ext-right-ear') && active) {
      const grad = ctx.createRadialGradient(ep.x, ep.y, 24, ep.x, ep.y, 220);
      grad.addColorStop(0, ep.kind === 'ext-right-ear' ? 'rgba(255, 248, 170, 0.62)' : 'rgba(255, 150, 200, 0.55)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, 220, 0, Math.PI * 2);
      ctx.fill();
    } else if (ep.kind === 'ext-sky-rainbow' && active) {
      // Shimmering prism pulse sweeping along the giant sky rainbow!
      const sweep = Math.PI * (0.1 + (1 - activeProg) * 0.8);
      const sx = 2880 - Math.cos(sweep) * 2050;
      const sy = 2640 - Math.sin(sweep) * 1710;
      const grad = ctx.createRadialGradient(sx, sy, 20, sx, sy, 280);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.5, 'rgba(255, 232, 130, 0.45)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, 280, 0, Math.PI * 2);
      ctx.fill();
    } else if (ep.kind === 'ext-cloud' && active) {
      // Cute smiling face & pastel raindrops on the tapped sky cloud!
      ctx.fillStyle = '#5c3d68';
      ctx.beginPath();
      ctx.arc(ep.x - 38, ep.y - 8, 9, 0, Math.PI * 2);
      ctx.arc(ep.x + 38, ep.y - 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 148, 190, 0.65)';
      ctx.beginPath();
      ctx.arc(ep.x - 58, ep.y + 8, 16, 0, Math.PI * 2);
      ctx.arc(ep.x + 58, ep.y + 8, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c3d68';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y + 6, 18, 0.15, Math.PI - 0.15);
      ctx.stroke();
    } else if (ep.kind === 'ext-giant-flowers' && active) {
      const pts = [[780, 1595], [1165, 1915], [565, 2350]];
      pts.forEach(([fx, fy], i) => {
        const r = 95 + Math.sin(time / 120 + i) * 22;
        const grad = ctx.createRadialGradient(fx, fy, 12, fx, fy, r);
        grad.addColorStop(0, 'rgba(255, 240, 135, 0.65)');
        grad.addColorStop(1, 'rgba(255, 180, 225, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(fx, fy, r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (ep.kind === 'ext-tail-tower' && active) {
      // Glowing cyan lighthouse beacon on top of the tail tower!
      const beaconX = 4925;
      const beaconY = 1365;
      const r = 175 + Math.sin(time / 100) * 28;
      const grad = ctx.createRadialGradient(beaconX, beaconY, 16, beaconX, beaconY, r);
      grad.addColorStop(0, 'rgba(130, 252, 255, 0.85)');
      grad.addColorStop(0.55, 'rgba(130, 210, 255, 0.35)');
      grad.addColorStop(1, 'rgba(130, 210, 255, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(beaconX, beaconY, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawElevatorCabin(ctx, time, state) {
  const x = ELEVATOR_X;
  const y = state.elevator.y;
  const moving = state.elevator.riding;

  ctx.save();
  // Soft braided golden pulley cable
  const cabH = 448;
  const cabW = 398;
  const cableGrad = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
  cableGrad.addColorStop(0, '#e5b865');
  cableGrad.addColorStop(0.5, '#fff5cc');
  cableGrad.addColorStop(1, '#d9a44e');
  ctx.fillStyle = cableGrad;
  ctx.fillRect(x - 5, 955, 10, Math.max(0, y - cabH + 34 - 955));

  // Soft moving shadow beneath cabin
  ctx.fillStyle = 'rgba(72, 38, 62, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y + 10, cabW * 0.42, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gentle organic bob/squish when starting or moving
  const bobScaleX = moving ? 1 + Math.sin(time / 110) * 0.014 : 1;
  const bobScaleY = moving ? 1 - Math.sin(time / 110) * 0.014 : 1;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(bobScaleX, bobScaleY);
  if (imgReady(elevatorCabinImg)) {
    ctx.drawImage(elevatorCabinImg, -cabW / 2, -cabH + 14, cabW, cabH);
  }
  ctx.restore();

  // Warm glowing beacon halo on the golden crest dome when riding!
  if (moving) {
    const domeY = y - cabH + 34;
    const g = ctx.createRadialGradient(x, domeY, 8, x, domeY, 84);
    g.addColorStop(0, 'rgba(255, 248, 175, 0.92)');
    g.addColorStop(0.5, 'rgba(255, 224, 102, 0.42)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, domeY, 84, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glossy pearlescent floor indicator pearls beside the shaft
  [1, 2, 3].forEach((lvl) => {
    const fy = FLOORS[lvl].y - 210;
    const isCurrent = state.elevator.floor === lvl && !moving;
    const r = isCurrent ? 19 : 13;
    const pg = ctx.createRadialGradient(ELEVATOR_SHAFT.right - 38, fy - 4, 2, ELEVATOR_SHAFT.right - 34, fy, r);
    pg.addColorStop(0, '#ffffff');
    pg.addColorStop(0.55, isCurrent ? '#ffe56b' : '#ffe8f0');
    pg.addColorStop(1, isCurrent ? '#f2a830' : '#e6a6be');
    ctx.fillStyle = pg;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(ELEVATOR_SHAFT.right - 34, fy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
}

function drawElevatorGlassOverlay(ctx, state) {
  if (!state.elevator.riding) return;
  const cabW = 356;
  const cabH = 384;
  const x = ELEVATOR_X;
  const y = state.elevator.y;

  ctx.save();
  ctx.fillStyle = 'rgba(255, 240, 250, 0.34)';
  ctx.beginPath();
  ctx.roundRect(x - cabW / 2 + 12, y - cabH + 12, cabW - 24, cabH - 34, [80, 80, 16, 16]);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 130, 175, 0.72)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y - cabH + 28);
  ctx.lineTo(x, y - 28);
  ctx.stroke();
  drawObj(ctx, 'huellita', x, y - cabH * 0.56, 84);
  ctx.restore();
}

function drawBadge(ctx, prop, x, y, time, isNear, zoom) {
  const bob = Math.sin(time / 520 + x * 0.006) * 5;
  const by = y + bob;
  const baseR = prop.minigame ? 42 : isNear ? 36 : 27;
  const zoomAdjust = zoom < 1.5 ? 1.3 : zoom < 2.8 ? 1.0 : 0.84;
  const r = baseR * zoomAdjust;

  ctx.save();
  if (prop.minigame || isNear) {
    ctx.fillStyle = prop.minigame ? 'rgba(255, 224, 92, 0.55)' : 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(x, by, r + 11 + Math.sin(time / 320) * 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = prop.minigame ? '#fff7c4' : 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = prop.minigame ? '#ff5f92' : '#f2adc4';
  ctx.lineWidth = prop.minigame || isNear ? 6 : 4;
  ctx.beginPath();
  ctx.arc(x, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (prop.icon) drawObj(ctx, prop.icon, x, by, r * 1.42);
  ctx.restore();
}

function drawProp(ctx, prop, time, state) {
  const { x, y, kind } = prop;
  const isNear = state.nearestProp === prop;
  const animUntil = state.propAnimations.get(prop.id) || 0;
  const activeProg = Math.max(0, (animUntil - performance.now()) / 900);
  const depthScale = getDepthScale(prop.floor, y);
  const popScale = depthScale * (activeProg > 0 ? 1 + Math.sin(activeProg * Math.PI * 3) * 0.09 : 1);

  ctx.fillStyle = 'rgba(65, 48, 54, 0.19)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, (isNear ? 82 : 68) * depthScale, 15 * depthScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isNear) {
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(x, y + 5, 92 * depthScale, 20 * depthScale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(popScale, popScale);
  ctx.translate(-x, -y);

  let badgeY = y - 178;

  if (kind === 'dream-bed') {
    const floatY = Math.sin(time / 720) * 10 - (activeProg > 0 ? 34 : 0);
    // Soft coral back pillows (exact dreampup-gallery2/3.jpg!)
    ctx.fillStyle = '#f28eb8';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 102 + floatY, 54, 48, 16);
    ctx.roundRect(x + 8, y - 102 + floatY, 54, 48, 16);
    ctx.fill();
    ctx.fillStyle = '#f6b1d8';
    ctx.beginPath();
    ctx.roundRect(x - 68, y - 82 + floatY, 136, 46, 22);
    ctx.fill();
    // Giant pastel puff cloud balls!
    [
      { dx: -68, dy: -32, r: 28, c: '#d8f1ff' },
      { dx: -35, dy: -22, r: 32, c: '#e5d4ff' },
      { dx: 0, dy: -19, r: 34, c: '#fff2b8' },
      { dx: 35, dy: -22, r: 32, c: '#f7d1f0' },
      { dx: 68, dy: -32, r: 28, c: '#d2f5dc' },
    ].forEach((pf) => {
      ctx.fillStyle = pf.c;
      ctx.beginPath();
      ctx.arc(x + pf.dx, y + pf.dy + floatY, pf.r, 0, Math.PI * 2);
      ctx.fill();
    });
    drawObj(ctx, 'estrella-brillante', x, y - 82 + floatY, 44);
    badgeY = y - 166 + floatY;
  } else if (kind === 'moon-lamp') {
    ctx.fillStyle = '#c9a6f2';
    ctx.fillRect(x - 7, y - 98, 14, 98);
    ctx.beginPath();
    ctx.ellipse(x, y, 32, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing blue cloud nightlight aura (DreamPup's nightlight tummy motif!)
    ctx.fillStyle = 'rgba(160, 232, 255, 0.42)';
    ctx.beginPath();
    ctx.arc(x, y - 114, 44 + Math.sin(time / 460) * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9ee9ff';
    ctx.beginPath();
    ctx.arc(x - 16, y - 92, 16, 0, Math.PI * 2);
    ctx.arc(x + 16, y - 92, 16, 0, Math.PI * 2);
    ctx.arc(x, y - 102, 20, 0, Math.PI * 2);
    ctx.fill();
    drawObj(ctx, 'luna', x, y - 122, 54);
    badgeY = y - 186;
  } else if (kind === 'popcorn-bowl') {
    // Striped pastel popcorn bowl (nod to DreamPup's unicorn horn filled with popcorn!)
    ctx.fillStyle = '#ff98be';
    ctx.beginPath();
    ctx.roundRect(x - 48, y - 56, 96, 56, [12, 12, 28, 28]);
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.fillRect(x - 28, y - 54, 14, 50);
    ctx.fillRect(x + 14, y - 54, 14, 50);
    // Fluffy popping star-popcorn kernels
    const hop = activeProg > 0 ? Math.abs(Math.sin(time / 70)) * 22 : Math.sin(time / 520) * 3;
    [
      { dx: -28, dy: -64, r: 15 },
      { dx: -8, dy: -74, r: 17 },
      { dx: 16, dy: -70, r: 16 },
      { dx: 30, dy: -60, r: 14 },
      { dx: 4, dy: -58, r: 15 },
    ].forEach((k, i) => {
      ctx.fillStyle = i % 2 === 0 ? '#fffbe0' : '#ffef9f';
      ctx.beginPath();
      ctx.arc(x + k.dx, y + k.dy - hop * (0.5 + (i % 3) * 0.25), k.r, 0, Math.PI * 2);
      ctx.fill();
    });
    badgeY = y - 144;
  } else if (kind === 'doozie-sofa') {
    // Official curved sparkling rainbow sofa (doozie-sala-oficial.jpg!)
    ctx.fillStyle = '#e85a8f';
    ctx.beginPath();
    ctx.roundRect(x - 80, y - 92, 160, 78, [44, 44, 24, 24]);
    ctx.fill();
    const cushionCols = ['#e6504a', '#ff984f', '#ffd659', '#ff70a6'];
    cushionCols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(x - 74 + i * 37, y - 66, 36, 56, 16);
      ctx.fill();
    });
    // Sparkle speckles like the official glittery couch
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 8; i++) {
      const sx = x - 62 + i * 18;
      const sy = y - 52 + ((i * 19) % 28);
      ctx.beginPath();
      ctx.arc(sx, sy, 2.6 + (Math.sin(time / 320 + i) > 0.3 ? 1.5 : 0), 0, Math.PI * 2);
      ctx.fill();
    }
    badgeY = y - 146;
  } else if (kind === 'idea-table') {
    // Official orange-slice round table + Doozie's puppy-head spiral Idea Notebook (doozie-gallery4 & 6!)
    ctx.fillStyle = '#ff9836';
    ctx.beginPath();
    ctx.ellipse(x, y - 24, 62, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff4c7';
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffad42';
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 44, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Puppy-head Idea Notebook
    ctx.fillStyle = '#ff729e';
    ctx.beginPath();
    ctx.ellipse(x - 28, y - 64, 12, 20, 0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 28, y - 64, 12, 20, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffdf9e';
    ctx.beginPath();
    ctx.ellipse(x, y - 62, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Spiral rings on top
    ctx.strokeStyle = '#ff9a3d';
    ctx.lineWidth = 3.5;
    for (let r = -12; r <= 12; r += 8) {
      ctx.beginPath();
      ctx.arc(x + r, y - 82, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Current sketched idea icon inside notebook
    const ideas = ['casa', 'estrella', 'corazon', 'cohete'];
    drawObj(ctx, ideas[(state.ideaIndex || 0) % ideas.length], x, y - 62, 28);
    badgeY = y - 140;
  } else if (kind === 'doctor-kit') {
    // Official Puppy Doctor Kit + Secret Agent Bone Rescue Gadget (Ep. 2 & Ep. 6!)
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#a364d9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 66, 104, 66, 18);
    ctx.fill();
    ctx.stroke();
    // Handle
    ctx.beginPath();
    ctx.arc(x, y - 66, 18, Math.PI, 0);
    ctx.stroke();
    // Paw-heart doctor badge (exact puggie-gallery3.jpg!)
    ctx.fillStyle = '#ff85b3';
    ctx.beginPath();
    ctx.arc(x - 18, y - 33, 18, 0, Math.PI * 2);
    ctx.fill();
    drawObj(ctx, 'corazon', x - 18, y - 33, 22);
    // Secret Agent golden bone gadget peeking on right
    ctx.fillStyle = '#ffd559';
    ctx.beginPath();
    ctx.roundRect(x + 6, y - 40, 34, 14, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 8, y - 39, 7, 0, Math.PI * 2);
    ctx.arc(x + 8, y - 27, 7, 0, Math.PI * 2);
    ctx.arc(x + 38, y - 39, 7, 0, Math.PI * 2);
    ctx.arc(x + 38, y - 27, 7, 0, Math.PI * 2);
    ctx.fill();
    // Purple dog-eared stethoscope perched on top
    ctx.strokeStyle = '#9b59c9';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(x, y - 86, 22, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = '#ff98bc';
    ctx.beginPath();
    ctx.arc(x + 22, y - 82, 11, 0, Math.PI * 2);
    ctx.fill();
    badgeY = y - 150;
  } else if (kind === 'wardrobe') {
    ctx.fillStyle = '#f48fa7';
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 140, 104, 140, 22);
    ctx.fill();
    ctx.fillStyle = '#fff2d2';
    ctx.beginPath();
    ctx.roundRect(x - 38, y - 124, 76, 108, 14);
    ctx.fill();
    drawObj(ctx, 'vestido', x - 6, y - 78, 56);
    // Puggie's pink Puggie Pouch hanging on the side!
    ctx.fillStyle = '#ff6b9d';
    ctx.beginPath();
    ctx.roundRect(x + 22, y - 54, 34, 28, [8, 8, 16, 16]);
    ctx.fill();
    // Little pizza slice peeking from Puggie's pouch!
    ctx.fillStyle = '#ffd052';
    ctx.beginPath();
    ctx.moveTo(x + 39, y - 66);
    ctx.lineTo(x + 29, y - 48);
    ctx.lineTo(x + 49, y - 48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e85b4c';
    ctx.beginPath();
    ctx.arc(x + 39, y - 54, 3, 0, Math.PI * 2);
    ctx.fill();
    badgeY = y - 180;
  } else if (kind === 'books') {
    ctx.fillStyle = '#a774cb';
    ctx.beginPath();
    ctx.roundRect(x - 54, y - 124, 108, 124, 18);
    ctx.fill();
    ctx.fillStyle = '#f8e9ff';
    ctx.beginPath();
    ctx.roundRect(x - 42, y - 110, 84, 96, 12);
    ctx.fill();
    ['#ff88aa', '#ffd562', '#6dd5d0', '#9f8cf5'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x - 34 + i * 17, y - 100, 14, 34, 5);
      ctx.fill();
    });
    // Cozy quilted coral blanket folded on bottom shelf (DreamPup's blanket ears!)
    ctx.fillStyle = '#f28b79';
    ctx.beginPath();
    ctx.roundRect(x - 34, y - 44, 68, 22, 10);
    ctx.fill();
    drawObj(ctx, 'libros', x, y - 58, 44);
    badgeY = y - 166;
  } else if (kind === 'craft-buffet') {
    // Official Crafty Zone curved-glass craft buffet counter + yellow puppy pompom bucket (doozie-gallery2 & boxpup-gallery3!)
    ctx.fillStyle = '#fff5e4';
    ctx.beginPath();
    ctx.roundRect(x - 88, y - 74, 176, 74, 18);
    ctx.fill();
    ctx.strokeStyle = '#ff98b8';
    ctx.lineWidth = 4;
    ctx.stroke();
    // Colorful craft trays (pompoms, buttons, gems)
    const trayCols = ['#ff6f9c', '#ffd44d', '#6cd87e', '#6bcaf5', '#b983ff'];
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = trayCols[i % trayCols.length];
      ctx.beginPath();
      ctx.arc(x - 66 + (i % 5) * 32, y - 64 - Math.floor(i / 5) * 14, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Curved clear glass sneeze-guard top
    ctx.fillStyle = 'rgba(205, 245, 255, 0.36)';
    ctx.strokeStyle = '#8ad8f0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x - 84, y - 114, 168, 46, [24, 24, 6, 6]);
    ctx.fill();
    ctx.stroke();
    // Official yellow puppy-faced pompom caddy sitting on top!
    ctx.fillStyle = '#ffe15d';
    ctx.beginPath();
    ctx.roundRect(x + 22, y - 144, 48, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#f2c44e';
    ctx.beginPath();
    ctx.ellipse(x + 18, y - 128, 6, 13, 0.3, 0, Math.PI * 2);
    ctx.ellipse(x + 74, y - 128, 6, 13, -0.3, 0, Math.PI * 2);
    ctx.fill();
    drawObj(ctx, 'paleta-pintor', x - 34, y - 128, 46);
    badgeY = y - 186;
  } else if (kind === 'craft-skateboard') {
    // Official BoxPup cardboard paint-skateboard with yellow button wheels! (boxpup-gallery4 & 6!)
    const rolling = performance.now() < (state.skateAnimUntil || 0);
    const slideX = rolling ? Math.sin(time / 120) * 42 : 0;
    // Wavy colorful paint trail on floor paper!
    const paintCols = ['#ff6f9c', '#ffd44d', '#6cd87e', '#6bcaf5'];
    ctx.lineWidth = 7;
    paintCols.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.beginPath();
      for (let t = -76; t <= 76; t += 16) {
        const py = y - 12 - i * 8 + Math.sin(t * 0.08 + i) * 6;
        if (t === -76) ctx.moveTo(x + t, py);
        else ctx.lineTo(x + t, py);
      }
      ctx.stroke();
    });
    // Skateboard body (corrugated cardboard + cyan deck)
    ctx.save();
    ctx.translate(x + slideX, y - 34);
    ctx.fillStyle = '#5bc5eb';
    ctx.strokeStyle = '#d99a5b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-64, -18, 128, 18, 12);
    ctx.fill();
    ctx.stroke();
    // Striped paper-straw axle + yellow button wheels
    ctx.strokeStyle = '#ff6b78';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-42, 4);
    ctx.lineTo(42, 4);
    ctx.stroke();
    [-40, 40].forEach((wx) => {
      ctx.fillStyle = '#ffd94a';
      ctx.strokeStyle = '#ff72a6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(wx, 12, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // 4 button holes
      ctx.fillStyle = '#d94d4d';
      [[-4, -4], [4, -4], [-4, 4], [4, 4]].forEach(([hx, hy]) => {
        ctx.beginPath();
        ctx.arc(wx + hx, 12 + hy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
    });
    // Pink pompom paint tail accent
    ctx.fillStyle = '#ff6aa8';
    ctx.beginPath();
    ctx.arc(54, -26, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    badgeY = y - 134;
  } else if (kind === 'lantern-stool') {
    // Official giant red button stool (boxpup-gallery2) + glowing paper lanterns (Ep. 5!)
    ctx.fillStyle = '#38a87e';
    ctx.fillRect(x - 16, y - 34, 32, 34);
    ctx.fillStyle = '#e04868';
    ctx.beginPath();
    ctx.ellipse(x, y - 38, 60, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff8fab';
    ctx.lineWidth = 4;
    ctx.stroke();
    // 4 giant button holes
    ctx.fillStyle = '#9e2640';
    [[-16, -42], [16, -42], [-14, -33], [14, -33]].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.ellipse(x + bx, y + by, 6, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    // Glowing paper lantern perched on top
    const glow = 0.65 + 0.35 * Math.sin(time / 400);
    ctx.fillStyle = `rgba(255, 224, 102, ${glow * 0.45})`;
    ctx.beginPath();
    ctx.arc(x, y - 84, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffcb57';
    ctx.beginPath();
    ctx.ellipse(x, y - 84, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff72a6';
    ctx.fillRect(x - 12, y - 110, 24, 6);
    ctx.fillRect(x - 12, y - 60, 24, 6);
    badgeY = y - 154;
  } else if (kind === 'pompom-stand') {
    // Official felt puppy T-shirt mannequin from Ep. 1 "You Be You!" (boxpup-gallery1.jpg!)
    ctx.fillStyle = '#d48248';
    ctx.fillRect(x - 7, y - 42, 14, 42);
    ctx.beginPath();
    ctx.ellipse(x, y, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // White T-shirt with sleeves
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - 48, y - 108, 96, 70, 18);
    ctx.fill();
    ctx.strokeStyle = '#f2d9c2';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Felt puppy head with stitched ears
    ctx.fillStyle = '#f0ae74';
    ctx.beginPath();
    ctx.ellipse(x - 28, y - 134, 12, 8, -0.45, 0, Math.PI * 2);
    ctx.ellipse(x + 28, y - 134, 12, 8, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x, y - 124, 25, 0, Math.PI * 2);
    ctx.fill();
    // Cycling custom T-shirt designs!
    const design = (state.shirtDesign || 0) % 4;
    if (design === 0) {
      // Official ric-rac waves + colorful pompoms!
      const pomCols = ['#ff719c', '#ffd44d', '#6cd87e', '#6bcaf5', '#b584f5'];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = pomCols[i % pomCols.length];
        ctx.beginPath();
        ctx.arc(x - 30 + (i % 4) * 20, y - 88 + Math.floor(i / 4) * 24, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (design === 1) {
      drawObj(ctx, 'arcoiris', x, y - 74, 54);
    } else if (design === 2) {
      drawObj(ctx, 'notas', x, y - 74, 52);
    } else {
      drawObj(ctx, 'estrella-brillante', x, y - 74, 54);
    }
    badgeY = y - 182;
  } else if (kind === 'shell-tub') {
    const tubGrad = ctx.createLinearGradient(x, y - 78, x, y);
    tubGrad.addColorStop(0, '#9df0f2');
    tubGrad.addColorStop(1, '#41b0be');
    ctx.fillStyle = tubGrad;
    ctx.beginPath();
    ctx.roundRect(x - 90, y - 76, 180, 76, 36);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#e8fbff';
      ctx.beginPath();
      ctx.arc(x - 58 + i * 29, y - 74 + Math.sin(time / 540 + i) * 4, 21, 0, Math.PI * 2);
      ctx.fill();
    }
    drawObj(ctx, 'burbujas', x, y - 96, 56);
    badgeY = y - 158;
  } else if (kind === 'jellyfish-dryer') {
    // Official Bubble Zone glowing jellyfish salon hood + Pearl Sequin Styler wand (crouton-gallery1 & seaquin-gallery4!)
    ctx.fillStyle = '#9be8f2';
    ctx.fillRect(x - 7, y - 118, 14, 118);
    ctx.beginPath();
    ctx.ellipse(x, y, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing blue jellyfish dome
    const hoodGrad = ctx.createRadialGradient(x, y - 122, 10, x, y - 115, 58);
    hoodGrad.addColorStop(0, '#b5f7ff');
    hoodGrad.addColorStop(1, '#48b2db');
    ctx.fillStyle = hoodGrad;
    ctx.beginPath();
    ctx.arc(x, y - 108, 48, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Glowing yellow wave rim (exact crouton-gallery1.jpg!)
    ctx.strokeStyle = '#fff599';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 48, y - 108);
    ctx.quadraticCurveTo(x - 24, y - 94, x, y - 108);
    ctx.quadraticCurveTo(x + 24, y - 122, x + 48, y - 108);
    ctx.stroke();
    // Pearl-topped Sequin Styler wand leaning beside it
    ctx.strokeStyle = '#f5c76b';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 36, y - 14);
    ctx.lineTo(x + 56, y - 82);
    ctx.stroke();
    ctx.fillStyle = '#f6c2ff';
    ctx.beginPath();
    ctx.arc(x + 58, y - 88, 14, 0, Math.PI * 2);
    ctx.fill();
    badgeY = y - 186;
  } else if (kind === 'fashion-runway') {
    // Official Bubble Zone fashion show runway with puppy-head bubble pillars (seaquin-gallery6.jpg!)
    ctx.fillStyle = '#ff98c8';
    ctx.beginPath();
    ctx.roundRect(x - 74, y - 30, 148, 30, 14);
    ctx.fill();
    ctx.fillStyle = '#fff0f8';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 24, 124, 14, 7);
    ctx.fill();
    // Glowing puppy-head bubble pillars on both sides
    [-58, 58].forEach((dx) => {
      ctx.fillStyle = 'rgba(182, 240, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(x + dx, y - 44, 16, 0, Math.PI * 2);
      ctx.arc(x + dx - 11, y - 58, 8, 0, Math.PI * 2);
      ctx.arc(x + dx + 11, y - 58, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    // Colorful layered couture dress spinning on runway!
    const spinW = 1 + Math.sin(time / 480) * 0.08;
    ctx.save();
    ctx.translate(x, y - 34);
    ctx.scale(spinW, 1);
    const tierCols = ['#ffe36e', '#ff9b54', '#ff78b8', '#b88cff', '#7ee389'];
    tierCols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(-22 - i * 4, -76 + i * 14, 44 + i * 8, 16, 6);
      ctx.fill();
    });
    ctx.restore();
    badgeY = y - 156;
  } else if (kind === 'shell-mirror') {
    // Official Bubble Zone vanity with puppy-ear mirror & pink salon mannequin head (seaquin-gallery5.jpg!)
    ctx.fillStyle = '#f9b3cb';
    ctx.beginPath();
    ctx.ellipse(x - 40, y - 106, 16, 30, -0.35, 0, Math.PI * 2);
    ctx.ellipse(x + 40, y - 106, 16, 30, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0f6';
    ctx.beginPath();
    ctx.roundRect(x - 44, y - 144, 88, 142, 44);
    ctx.fill();
    ctx.fillStyle = '#c9f7ff';
    ctx.beginPath();
    ctx.ellipse(x, y - 78, 33, 50, 0, 0, Math.PI * 2);
    ctx.fill();
    // Little pink puppy salon mannequin head beside the vanity!
    ctx.fillStyle = '#ff8eb8';
    ctx.beginPath();
    ctx.arc(x - 42, y - 32, 18, 0, Math.PI * 2);
    ctx.ellipse(x - 58, y - 34, 7, 11, 0.4, 0, Math.PI * 2);
    ctx.ellipse(x - 26, y - 34, 7, 11, -0.4, 0, Math.PI * 2);
    ctx.fill();
    drawObj(ctx, 'concha', x, y - 140, 42);
    badgeY = y - 188;
  } else if (kind === 'blender') {
    ctx.fillStyle = '#f293a9';
    ctx.beginPath();
    ctx.roundRect(x - 80, y - 68, 160, 70, 18);
    ctx.fill();
    ctx.fillStyle = '#fff5db';
    ctx.beginPath();
    ctx.roundRect(x - 90, y - 82, 180, 24, 12);
    ctx.fill();
    ctx.fillStyle = '#6ec8c4';
    ctx.beginPath();
    ctx.roundRect(x - 30, y - 150, 60, 74, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 21, y - 138, 42, 46);
    ctx.fillStyle = '#ff7296';
    ctx.fillRect(x - 21, y - 112, 42, 20);
    drawObj(ctx, 'fresa', x - 54, y - 96, 42);
    drawObj(ctx, 'vaso', x + 54, y - 98, 44);
    badgeY = y - 196;
  } else if (kind === 'puppy-fridge') {
    // Official Pink Sleeping Puppy Fridge (creampup-gallery3/4) + Frosted Gingerbread Doghouse (creampup-gallery5!)
    ctx.fillStyle = '#ff88b0';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 136, 78, 136, 28);
    ctx.fill();
    // Floppy blue fridge ear!
    ctx.fillStyle = '#4f9be8';
    ctx.beginPath();
    ctx.ellipse(x + 18, y - 116, 12, 24, -0.35, 0, Math.PI * 2);
    ctx.fill();
    // Cute sleeping face + white bone magnet on fridge door
    ctx.strokeStyle = '#753954';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x - 36, y - 102, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x - 10, y - 102, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - 38, y - 58, 30, 10, 5);
    ctx.fill();
    // Frosted Gingerbread Doghouse beside it!
    ctx.fillStyle = '#c48144';
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 56);
    ctx.lineTo(x + 42, y - 92);
    ctx.lineTo(x + 74, y - 56);
    ctx.lineTo(x + 74, y);
    ctx.lineTo(x + 10, y);
    ctx.closePath();
    ctx.fill();
    // White piped icing roofline
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 56);
    ctx.lineTo(x + 42, y - 92);
    ctx.lineTo(x + 74, y - 56);
    ctx.stroke();
    ctx.fillStyle = '#754422';
    ctx.beginPath();
    ctx.roundRect(x + 30, y - 34, 24, 34, [12, 12, 0, 0]);
    ctx.fill();
    badgeY = y - 178;
  } else if (kind === 'woofle-bar') {
    // Official Wacky Woofles station (puppy-ear waffles from creampup-gallery2 & 3.jpg!)
    ctx.fillStyle = '#a8e4df';
    ctx.beginPath();
    ctx.roundRect(x - 70, y - 58, 140, 58, 18);
    ctx.fill();
    ctx.fillStyle = '#fff5db';
    ctx.beginPath();
    ctx.roundRect(x - 78, y - 70, 156, 20, 10);
    ctx.fill();
    // Mint plate holding giant puppy-ear waffle!
    ctx.fillStyle = '#8ef0e0';
    ctx.beginPath();
    ctx.ellipse(x, y - 82, 54, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Waffle with puppy ears!
    ctx.fillStyle = '#f2b749';
    ctx.strokeStyle = '#c98524';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(x - 36, y - 102, 14, 18, 0.45, 0, Math.PI * 2);
    ctx.ellipse(x + 36, y - 102, 14, 18, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - 96, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cycling Wacky Woofle toppings!
    const style = (state.woofleStyle || 0) % 3;
    // Whipped cream eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 11, y - 101, 7.5, 0, Math.PI * 2);
    ctx.arc(x + 11, y - 101, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3c231a';
    ctx.beginPath();
    ctx.arc(x - 11, y - 101, 3, 0, Math.PI * 2);
    ctx.arc(x + 11, y - 101, 3, 0, Math.PI * 2);
    ctx.fill();
    if (style === 0) {
      drawObj(ctx, 'fresa', x, y - 84, 24);
    } else if (style === 1) {
      drawObj(ctx, 'sandia', x, y - 84, 26);
    } else {
      ctx.fillStyle = '#ff7ab8';
      ctx.beginPath();
      ctx.roundRect(x - 16, y - 88, 32, 10, 5);
      ctx.fill();
    }
    badgeY = y - 166;
  } else if (kind === 'glow-pops') {
    // Official glass bowl + puppy-head wooden spoon (creampup-gallery4) + Glow Pops (Ep. 5) + Puppy Milkshake!
    ctx.fillStyle = '#f2a183';
    ctx.beginPath();
    ctx.roundRect(x - 66, y - 62, 132, 64, 18);
    ctx.fill();
    ctx.fillStyle = '#fff5d9';
    ctx.beginPath();
    ctx.roundRect(x - 76, y - 76, 152, 22, 11);
    ctx.fill();
    // Glass mixing bowl with carved puppy spoon
    ctx.fillStyle = 'rgba(255, 252, 238, 0.92)';
    ctx.strokeStyle = '#a8dff0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x - 24, y - 92, 26, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#c48850';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 92);
    ctx.lineTo(x - 4, y - 128);
    ctx.stroke();
    // Glowing cotton-candy Glow Pop & puppy milkshake cup!
    ctx.fillStyle = 'rgba(255, 168, 228, 0.45)';
    ctx.beginPath();
    ctx.arc(x + 34, y - 114, 28 + Math.sin(time / 420) * 4, 0, Math.PI * 2);
    ctx.fill();
    drawObj(ctx, 'helado', x + 34, y - 112, 48);
    badgeY = y - 170;
  } else if (kind === 'dj-booth') {
    // Official 360° circular purple DJ Booth with twin turntables & rainbow equalizer (swaggywaggy-gallery3.jpg!)
    ctx.fillStyle = '#5c41a6';
    ctx.beginPath();
    ctx.roundRect(x - 78, y - 76, 156, 76, 22);
    ctx.fill();
    ctx.fillStyle = '#8462d4';
    ctx.beginPath();
    ctx.ellipse(x, y - 76, 94, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    // Rainbow equalizer pads
    const eqCols = ['#ff6fa8', '#ffe05d', '#6befff', '#88f29e'];
    eqCols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(x - 18 + i * 10, y - 82, 7, 14);
    });
    const spin = time / 280;
    [-48, 48].forEach((dx) => {
      ctx.save();
      ctx.translate(x + dx, y - 78);
      ctx.rotate(spin);
      ctx.fillStyle = '#2d234f';
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6befff';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = '#ff6fa8';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    badgeY = y - 156;
  } else if (kind === 'dance-pad') {
    const colors = ['#ff71a8', '#ffe259', '#67ecdf', '#b88eff'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = colors[(i + Math.floor(time / 360)) % 4];
      ctx.beginPath();
      ctx.roundRect(x - 72 + i * 37, y - 18, 32, 18, 7);
      ctx.fill();
    }
    drawObj(ctx, 'notas', x, y - 64 + Math.sin(time / 480) * 6, 52);
    badgeY = y - 134;
  } else if (kind === 'drum-sofa') {
    // Official Boogie Zone color-block glowing sofa + puppy-silhouette drum coffee table (swaggywaggy-gallery7.jpg!)
    const sofaCols = ['#4ec498', '#4fa3ff', '#ff74a8'];
    sofaCols.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x - 66 + i * 44, y - 72, 46, 54, 16);
      ctx.fill();
    });
    // Drum coffee table in front with puppy-head icon
    ctx.fillStyle = '#b4b8cc';
    ctx.beginPath();
    ctx.roundRect(x - 42, y - 34, 84, 34, 12);
    ctx.fill();
    ctx.fillStyle = '#fff29c';
    ctx.beginPath();
    ctx.ellipse(x, y - 34, 44, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9aa0ba';
    ctx.lineWidth = 4;
    ctx.stroke();
    drawObj(ctx, 'huellita', x, y - 36, 26);
    badgeY = y - 138;
  } else if (kind === 'hamster-piano') {
    // Official Swaggy Waggy purple rounded piano with TRANSPARENT HAMSTER TUBES + ALL 5 HAMSTER PUPS! (swaggywaggy-gallery8.jpg!)
    const popping = performance.now() < (state.hamsterPopUntil || 0) || performance.now() < state.danceUntil;
    // Transparent hamster tubes rising from top of piano!
    const tubeXs = [-56, -28, 0, 28, 56];
    tubeXs.forEach((dx, i) => {
      const h = 44 + (i % 2) * 18;
      ctx.fillStyle = 'rgba(215, 240, 255, 0.45)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x + dx - 13, y - 92 - h, 26, h + 10, 12);
      ctx.fill();
      ctx.stroke();
      // Hamster Pup peeking / popping out of its tube!
      const peekOffset = popping
        ? Math.abs(Math.sin(time / 140 + i * 1.1)) * 22
        : Math.max(0, Math.sin(time / 820 + i * 1.4)) * 12;
      drawHamsterPupSprite(
        ctx,
        x + dx,
        y - 84 - h - peekOffset,
        HAMSTER_PUPS_META[i],
        0.58,
        time + i * 200,
        { happy: popping, facing: i < 2 ? 1 : -1 },
      );
    });
    // Rounded purple piano body
    ctx.fillStyle = '#7e59d4';
    ctx.beginPath();
    ctx.roundRect(x - 84, y - 96, 168, 96, [52, 52, 18, 18]);
    ctx.fill();
    ctx.strokeStyle = '#a8e3ff';
    ctx.lineWidth = 5;
    ctx.stroke();
    // Pinkish-white piano keys + dark purple black keys
    for (let k = 0; k < 7; k++) {
      const lift = popping ? Math.sin(time / 120 + k) * 4 : 0;
      ctx.fillStyle = '#ffe8f5';
      ctx.beginPath();
      ctx.roundRect(x - 68 + k * 20, y - 48 - lift, 17, 34, 5);
      ctx.fill();
    }
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = '#3c2566';
      ctx.fillRect(x - 56 + k * 24, y - 48, 10, 19);
    }
    badgeY = y - 196;
  } else if (kind === 'bone-controller') {
    // Official golden Dog-Bone Controller with colorful gem buttons! (gamepup-gallery1 & 6.jpg!)
    ctx.fillStyle = '#f2b844';
    ctx.strokeStyle = '#c9821e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(x - 54, y - 62, 108, 40, 20);
    ctx.fill();
    ctx.stroke();
    [[-50, -60], [-50, -24], [50, -60], [50, -24]].forEach(([dx, dy]) => {
      ctx.fillStyle = '#f2b844';
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = '#f2b844';
    ctx.fillRect(x - 48, y - 58, 96, 32);
    // Glowing colorful gem buttons
    const gems = [
      { dx: -46, dy: -42, c: '#ff5e92', r: 9.5 },
      { dx: -14, dy: -36, c: '#5ce1ff', r: 7.5 },
      { dx: 0, dy: -46, c: '#6be884', r: 9 },
      { dx: 14, dy: -36, c: '#b87dff', r: 7.5 },
      { dx: 46, dy: -42, c: '#ff70c2', r: 9.5 },
    ];
    gems.forEach((g) => {
      ctx.fillStyle = g.c;
      ctx.beginPath();
      ctx.arc(x + g.dx, y + g.dy, g.r, 0, Math.PI * 2);
      ctx.fill();
    });
    badgeY = y - 134;
  } else if (kind === 'world-portal') {
    // Official GamePup World Portal Arcade Screen cycling Space / Arctic Snow / Jungle / DinoPup World!
    ctx.fillStyle = '#5e6ae0';
    ctx.beginPath();
    ctx.roundRect(x - 50, y - 142, 100, 142, 22);
    ctx.fill();
    const worldIdx = (state.gameWorld || 0) % 4;
    const screenBgs = ['#2b2e78', '#a8ebff', '#5bd684', '#b8f078'];
    const screenIcons = ['cohete', 'nube', 'flor', 'huellita'];
    ctx.fillStyle = screenBgs[worldIdx];
    ctx.beginPath();
    ctx.roundRect(x - 38, y - 126, 76, 68, 14);
    ctx.fill();
    drawObj(ctx, screenIcons[worldIdx], x, y - 92, 46);
    // Arcade joystick + colorful buttons
    ctx.fillStyle = '#ff6fa8';
    ctx.beginPath();
    ctx.arc(x - 18, y - 40, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe05d';
    ctx.beginPath();
    ctx.arc(x + 12, y - 40, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6befff';
    ctx.beginPath();
    ctx.arc(x + 28, y - 40, 7, 0, Math.PI * 2);
    ctx.fill();
    badgeY = y - 184;
  } else if (kind === 'dino-garage') {
    // Official DinoPup Rescue Vehicles from gamepup-gallery4.jpg (Purple Dino-Car, Yellow Bronto-Digger, Blue Plesio-Boat)!
    const vehicleIdx = (state.dinoVehicle || 0) % 3;
    const driveOffset = activeProg > 0 ? Math.sin(activeProg * Math.PI * 2) * 34 : 0;
    ctx.save();
    ctx.translate(x + driveOffset, y - 22);
    if (vehicleIdx === 0) {
      // Purple Dino Racecar ("Rexy Girl" style!)
      ctx.fillStyle = '#a44ce0';
      ctx.beginPath();
      ctx.roundRect(-58, -32, 116, 30, 16);
      ctx.fill();
      // Dino back spikes
      ctx.fillStyle = '#ff6ca8';
      for (let s = -40; s <= 20; s += 16) {
        ctx.beginPath();
        ctx.arc(s, -34, 8, Math.PI, 0);
        ctx.fill();
      }
      // Lightning stripe
      ctx.fillStyle = '#ffb845';
      ctx.beginPath();
      ctx.moveTo(-26, -16);
      ctx.lineTo(14, -22);
      ctx.lineTo(4, -10);
      ctx.closePath();
      ctx.fill();
      // Cute eye & paw wheels
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(40, -20, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241c38';
      ctx.beginPath();
      ctx.arc(42, -20, 3, 0, Math.PI * 2);
      ctx.fill();
      [-34, 32].forEach((wx) => {
        ctx.fillStyle = '#333645';
        ctx.beginPath();
        ctx.arc(wx, 2, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9be85c';
        ctx.beginPath();
        ctx.arc(wx, 2, 7, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (vehicleIdx === 1) {
      // Yellow Brontosaurus Digger / Excavator
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.roundRect(-48, -42, 64, 42, 14);
      ctx.fill();
      ctx.fillStyle = '#9beeff';
      ctx.beginPath();
      ctx.roundRect(-40, -34, 30, 22, 8);
      ctx.fill();
      // Long dino neck + head
      ctx.strokeStyle = '#ffd94a';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(8, -28);
      ctx.lineTo(28, -68);
      ctx.stroke();
      ctx.fillStyle = '#241c38';
      ctx.beginPath();
      ctx.arc(32, -70, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Orange digger scoop
      ctx.fillStyle = '#ff9838';
      ctx.beginPath();
      ctx.arc(54, -14, 16, 0, Math.PI);
      ctx.fill();
      [-28, 12].forEach((wx) => {
        ctx.fillStyle = '#333645';
        ctx.beginPath();
        ctx.arc(wx, 2, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d88cff';
        ctx.beginPath();
        ctx.arc(wx, 2, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      // Blue Plesiosaur Boat with yellow propeller
      ctx.fillStyle = '#5eb0ff';
      ctx.beginPath();
      ctx.roundRect(-52, -26, 98, 28, [8, 8, 22, 22]);
      ctx.fill();
      ctx.strokeStyle = '#5eb0ff';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(32, -18);
      ctx.lineTo(44, -52);
      ctx.stroke();
      ctx.fillStyle = '#241c38';
      ctx.beginPath();
      ctx.arc(47, -54, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe35c';
      ctx.beginPath();
      ctx.arc(-58, -10, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    badgeY = y - 144;
  } else if (kind === 'paw-trophy') {
    // Official Sparkling Rainbow Paw-Bullseye Trophy (gamepup-gallery2.jpg!)
    ctx.fillStyle = '#ff94c4';
    ctx.beginPath();
    ctx.roundRect(x - 42, y - 28, 84, 28, 12);
    ctx.fill();
    const cupGrad = ctx.createLinearGradient(x, y - 122, x, y - 28);
    cupGrad.addColorStop(0, '#6ce8f5');
    cupGrad.addColorStop(0.55, '#99f089');
    cupGrad.addColorStop(1, '#ffe066');
    ctx.fillStyle = cupGrad;
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 28);
    ctx.lineTo(x - 44, y - 110);
    ctx.lineTo(x + 44, y - 110);
    ctx.lineTo(x + 24, y - 28);
    ctx.closePath();
    ctx.fill();
    // Rainbow bullseye paw emblem on cup
    ['#ff6b9d', '#ffe05d', '#6ce8f5'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y - 78, 20 - i * 6, 0, Math.PI * 2);
      ctx.fill();
    });
    // Star handles
    drawObj(ctx, 'estrella', x - 44, y - 62, 32);
    drawObj(ctx, 'estrella', x + 44, y - 62, 32);
    badgeY = y - 166;
  } else if (kind === 'garden') {
    // Official Puppy Patch Singing Flowers with smiling faces! (doozie-gallery5 & puggie-gallery5!)
    ctx.fillStyle = '#b57b52';
    ctx.beginPath();
    ctx.roundRect(x - 96, y - 36, 192, 40, 18);
    ctx.fill();
    const total = 5 + state.gardenBlooms;
    const fColors = ['#ff7da6', '#ffe05d', '#b994ff', '#6ee3de', '#ffa563'];
    for (let i = 0; i < total; i++) {
      const fx = x - 70 + (i % 6) * 28;
      const fy = y - 74 - Math.floor(i / 6) * 26 - (i % 2) * 14;
      const sway = Math.sin(time / 540 + i) * 6;
      ctx.strokeStyle = '#3f9c4e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(fx, y - 30);
      ctx.lineTo(fx + sway, fy);
      ctx.stroke();
      drawFlower(ctx, fx + sway, fy, 16, fColors[i % fColors.length]);
      // Cute smiling face inside each singing flower!
      ctx.fillStyle = '#4a2b20';
      ctx.beginPath();
      ctx.arc(fx + sway - 3, fy - 1.5, 1.8, 0, Math.PI * 2);
      ctx.arc(fx + sway + 3, fy - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#4a2b20';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(fx + sway, fy + 1.5, 2.8, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    badgeY = y - 156;
  } else if (kind === 'wish-lantern') {
    // Official PixiePup Wishing Dandelion Puff + Glow Cruise Lantern (Ep. 5 & Ep. 7, pixiepup-gallery1.jpg!)
    const glowOn = performance.now() < (state.glowCruiseUntil || 0);
    ctx.strokeStyle = '#47a855';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 10, y - 55, x, y - 92);
    ctx.stroke();
    // Magical sparkling dandelion wish-puff halo
    ctx.fillStyle = glowOn ? 'rgba(255, 235, 115, 0.58)' : 'rgba(255, 210, 240, 0.36)';
    ctx.beginPath();
    ctx.arc(x, y - 98, glowOn ? 52 : 38 + Math.sin(time / 440) * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5fb';
    ctx.beginPath();
    ctx.arc(x, y - 98, 24, 0, Math.PI * 2);
    ctx.fill();
    drawObj(ctx, 'estrella-brillante', x, y - 98, 38);
    // Cute spotted mushroom base beside it
    ctx.fillStyle = '#ff6b9e';
    ctx.beginPath();
    ctx.arc(x + 42, y - 22, 24, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#fff2d8';
    ctx.fillRect(x + 33, y - 22, 18, 22);
    badgeY = y - 162;
  } else if (kind === 'fairy-tree') {
    // Official PixiePup Treehouse Door with 3 petal stained-glass windows + Flower Swing (pixiepup-gallery5 & doozie-gallery5!)
    ctx.fillStyle = '#5eb858';
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 134, 104, 134, [52, 52, 14, 14]);
    ctx.fill();
    // Arched green wooden door + 3 petal windows (pink center, yellow sides!)
    ctx.fillStyle = '#478f48';
    ctx.beginPath();
    ctx.roundRect(x - 32, y - 96, 64, 94, [32, 32, 8, 8]);
    ctx.fill();
    ctx.fillStyle = '#ff85b8';
    ctx.beginPath();
    ctx.ellipse(x, y - 72, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe36e';
    ctx.beginPath();
    ctx.ellipse(x - 18, y - 62, 8, 12, -0.2, 0, Math.PI * 2);
    ctx.ellipse(x + 18, y - 62, 8, 12, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Hanging flower swing to the side!
    const swingAngle = Math.sin(time / (activeProg > 0 ? 150 : 620)) * (activeProg > 0 ? 0.32 : 0.08);
    ctx.save();
    ctx.translate(x - 56, y - 110);
    ctx.rotate(swingAngle);
    ctx.strokeStyle = '#d9b56c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-12, 0);
    ctx.lineTo(-12, 66);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 66);
    ctx.stroke();
    ctx.fillStyle = '#ff9ec8';
    ctx.beginPath();
    ctx.ellipse(0, 68, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawObj(ctx, 'flor', x, y - 134, 48);
    badgeY = y - 190;
  } else if (kind === 'watering-can') {
    const tilt = activeProg > 0 ? -0.45 : Math.sin(time / 900) * 0.04;
    ctx.save();
    ctx.translate(x, y - 44);
    ctx.rotate(tilt);
    ctx.fillStyle = '#5ec4e8';
    ctx.beginPath();
    ctx.roundRect(-42, -30, 80, 62, 20);
    ctx.fill();
    ctx.fillStyle = '#9fe9ff';
    ctx.beginPath();
    ctx.roundRect(-70, -16, 36, 14, 7);
    ctx.fill();
    drawObj(ctx, 'flor', -2, 2, 40);
    ctx.restore();
    // Glowing Message in a Bottle (Ep. 5 Glow Cruise invitation!)
    ctx.fillStyle = 'rgba(150, 245, 255, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x + 42, y - 42, 24, 40, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe46b';
    ctx.beginPath();
    ctx.arc(x + 54, y - 22, 7, 0, Math.PI * 2);
    ctx.fill();
    badgeY = y - 140;
  }

  ctx.restore();
  const scaledBadgeY = y + (badgeY - y) * depthScale;
  drawBadge(ctx, prop, x, scaledBadgeY, time, isNear, state.camera.zoom);
}

// Cute glossy picture-only expression bubble above NPCs (100% visual for a 4-year-old!)
function drawExpressionBubble(ctx, x, y, expression, time) {
  if (!expression) return;
  const remaining = expression.until - performance.now();
  if (remaining <= 0) return;

  const alpha = remaining < 350 ? remaining / 350 : 1;
  const bob = Math.sin(time / 340) * 5;
  const bx = x + 46;
  const by = y - 24 + bob;

  const moodBorders = {
    happy: '#ff78a5',
    curious: '#6dcaf7',
    play: '#ffc84d',
    sleepy: '#b594f5',
  };
  const borderColor = moodBorders[expression.mood] || '#ff78a5';

  ctx.save();
  ctx.globalAlpha = alpha;
  // Little speech-thought dots leading from character to bubble
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 18, y + 8, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(x + 30, y - 4, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Main cloud bubble
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(80, 50, 70, 0.16)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.arc(bx, by, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  drawObj(ctx, expression.icon, bx, by, 48);
  ctx.restore();
}

// Calm, realistic ground shadow
function drawShadow(ctx, x, y, radiusX, lift = 0) {
  const s = Math.max(0.65, 1 - lift / 180);
  ctx.fillStyle = 'rgba(62, 45, 50, 0.22)';
  ctx.beginPath();
  ctx.ellipse(x, y + 4, radiusX * s, radiusX * 0.26 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

// ===== BIOMECHANICAL 15-PART MULTI-JOINT DOOZIE RIG (doozie-rig-v2.png) =====
// True 2-joint Shoulder + Phase-Lagged Bending Elbow arms (zero locked elbows!),
// 3-joint Hip + Knee + Ankle/Sneaker walk cycle (heel-strike -> flat-foot -> toe-off -> knee-lift swing),
// and springy secondary follow-through on both giant curly puffs!
const DOOZIE_PARTS = {
  head:             { sx: 0,    sy: 0,   sw: 420, sh: 370, px: 210, py: 342 },
  puffL:            { sx: 430,  sy: 0,   sw: 210, sh: 290, px: 185, py: 145 },
  puffR:            { sx: 650,  sy: 0,   sw: 160, sh: 260, px: 26,  py: 130 },
  torso:            { sx: 820,  sy: 0,   sw: 170, sh: 240, px: 85,  py: 205 },
  upperArmFront:    { sx: 1000, sy: 0,   sw: 96,  sh: 118, px: 48,  py: 28 },
  upperArmBack:     { sx: 1100, sy: 0,   sw: 96,  sh: 118, px: 48,  py: 28 },
  forearmFront:     { sx: 0,    sy: 380, sw: 96,  sh: 155, px: 48,  py: 20 },
  forearmWalkFront: { sx: 105,  sy: 380, sw: 96,  sh: 135, px: 48,  py: 18 },
  forearmBack:      { sx: 210,  sy: 380, sw: 96,  sh: 135, px: 48,  py: 18 },
  thighFront:       { sx: 320,  sy: 380, sw: 90,  sh: 132, px: 45,  py: 26 },
  shinFront:        { sx: 420,  sy: 380, sw: 90,  sh: 118, px: 45,  py: 24 },
  thighBack:        { sx: 520,  sy: 380, sw: 90,  sh: 132, px: 45,  py: 26 },
  shinBack:         { sx: 620,  sy: 380, sw: 90,  sh: 126, px: 45,  py: 24 },
  sneakerFront:     { sx: 720,  sy: 380, sw: 120, sh: 86,  px: 36,  py: 16 },
  sneakerBack:      { sx: 850,  sy: 380, sw: 120, sh: 86,  px: 36,  py: 16 },
};

function drawDooziePart(ctx, name) {
  const p = DOOZIE_PARTS[name];
  ctx.drawImage(doozieRigImg, p.sx, p.sy, p.sw, p.sh, -p.px, -p.py, p.sw, p.sh);
}

function computeDoozieLegPose(phase, walkW, { isDancing, isJumping, dancePhase }) {
  if (isJumping) {
    return { hip: -0.34, knee: 0.72, ankle: 0.16 };
  }
  if (isDancing) {
    const s = Math.sin(dancePhase);
    const hip = s * 0.22;
    const knee = Math.max(0, Math.cos(dancePhase)) * 0.42 + 0.08;
    const ankle = -(hip + knee) * 0.65;
    return { hip, knee, ankle };
  }
  // Smooth Richard Williams preschooler walk cycle (p=0 contact, pi/2 mid-stance, pi push-off, 3pi/2 passing swing)
  const hip = (-0.42 * Math.cos(phase) - 0.04 * Math.sin(phase * 2)) * walkW;
  const swingLift = Math.pow(Math.max(0, -Math.sin(phase - 0.12)), 1.35);
  const stanceCushion = Math.pow(Math.max(0, Math.sin(phase - 0.18)), 1.45);
  const knee = (0.04 + 0.74 * swingLift + 0.15 * stanceCushion) * walkW;

  // Ankle rolls heel-strike -> flat sole on ground -> toe-off -> relaxed swing
  const flatGround = -(hip + knee);
  const stanceFactor = Math.max(0, Math.sin(phase));
  const heelStrike = Math.pow(Math.max(0, Math.cos(phase)), 2.2) * -0.18;
  const toeOff = Math.pow(Math.max(0, -Math.cos(phase - 0.25)), 2.0) * 0.28;
  const ankle = (flatGround * stanceFactor + (heelStrike + toeOff) * (1 - stanceFactor * 0.55)) * walkW;
  return { hip, knee, ankle };
}

function computeDoozieArmPose(phase, walkW, { isBack, isDancing, isJumping, celebrating, breath, time }) {
  // Human arm kinematics: 0 = hanging straight down; negative = forward/upward; elbow ALWAYS <= 0 (natural flexion only!)
  if (isJumping) {
    return isBack
      ? { shoulder: -1.55, elbow: -0.45, openHand: false }
      : { shoulder: -1.72, elbow: -0.42, openHand: true };
  }
  if (isDancing) {
    const beat = time / 145 + (isBack ? 0 : Math.PI);
    const shoulder = -0.58 + Math.sin(beat) * 0.46;
    const elbow = -0.78 - Math.max(0, Math.sin(beat - 0.55)) * 0.52;
    return { shoulder, elbow, openHand: !isBack };
  }
  if (celebrating && !isBack) {
    // Warm cheerful wave driven from the ELBOW while upper arm holds gently lifted!
    const shoulder = -1.25 + Math.sin(time / 240) * 0.07;
    const elbow = -1.08 + Math.sin(time / 82) * 0.42;
    return { shoulder, elbow, openHand: true };
  }

  // Natural relaxed walking swing with phase-lagged elbow follow-through (NEVER locked!)
  // Forward swing bends elbow gracefully (~-0.72 rad); back swing relaxes elbow nearly straight (~-0.10 rad)
  const idleShoulder = isBack ? -0.16 + breath * 0.025 : 0.06 - breath * 0.025;
  const idleElbow = isBack ? -0.14 + breath * 0.03 : -0.18 - breath * 0.03;

  const swingShoulder = -0.44 * Math.cos(phase) + 0.05;
  const forwardFollow = 0.5 - 0.5 * Math.cos(phase - 0.6); // lagged 0.6 rad behind shoulder for organic forearm inertia!
  const swingElbow = -0.10 - 0.66 * Math.pow(forwardFollow, 1.15);

  const shoulder = idleShoulder * (1 - walkW) + swingShoulder * walkW;
  const elbow = idleElbow * (1 - walkW) + swingElbow * walkW;
  return { shoulder, elbow, openHand: false };
}

function drawDoozieRiggedBody(ctx, x, y, height, time, actor, {
  isDancing = false,
  celebrating = false,
  bigJump = 0,
  inElevator = false,
  dragging = false,
} = {}) {
  const speedRatio = inElevator ? 0 : dragging ? 0.35 : (actor.speedRatio || 0);
  const stride = dragging ? time / 115 : (actor.stridePhase || 0);
  const rawW = Math.max(0, Math.min(1, speedRatio * 1.45));
  const walkW = rawW * rawW * (3 - 2 * rawW); // smoothstep for silky start/stop!
  const isJumping = bigJump > 10;

  // Double-frequency walking bounce (lowest on recoil, highest on mid-passing!)
  const walkBounce = walkW * (0.5 - 0.5 * Math.cos(stride * 2)) * 13;
  const danceHop = isDancing ? Math.abs(Math.sin(time / 145)) * 22 : (celebrating && !isJumping ? Math.abs(Math.sin(time / 160)) * 14 : 0);
  const totalLift = Math.max(0, bigJump + danceHop + walkBounce);

  const breath = Math.sin(time / 1000);
  const scale = height / 755;
  const facingScale = Math.abs(actor.visualFacing || 1) < 0.08
    ? ((actor.facing || 1) >= 0 ? 0.08 : -0.08)
    : (actor.visualFacing || 1);

  const squashX = 1 + (walkW * Math.cos(stride * 2) * 0.022) - breath * 0.009;
  const squashY = 1 - (walkW * Math.cos(stride * 2) * 0.022) + breath * 0.011;

  // Natural forward lean into walk + subtle energetic sway
  const torsoTilt = isJumping
    ? -0.06
    : isDancing
      ? Math.sin(time / 145) * 0.10
      : walkW * (0.075 + Math.sin(stride * 2) * 0.018) + breath * 0.01;

  // Head stabilizes eyes level while nodding gently with phase-lagged rhythm
  const headTilt = isDancing
    ? Math.sin(time / 145 - 0.45) * 0.11
    : -torsoTilt * 0.52 + Math.sin(stride * 2 - 0.5) * 0.028 * walkW + Math.sin(time / 1400) * 0.02;

  // Springy secondary follow-through on both giant curly pigtails!
  const puffMotion = isJumping
    ? -0.18
    : isDancing
      ? Math.sin(time / 145 - 0.7) * 0.14
      : Math.sin(stride * 2 - 0.75) * 0.085 * walkW + breath * 0.018;

  // Legs: Front/Near leg uses stride, Back/Far leg uses stride + PI
  const dancePhase = time / 145;
  const legFront = computeDoozieLegPose(stride, walkW, { isDancing, isJumping, dancePhase });
  const legBack = computeDoozieLegPose(stride + Math.PI, walkW, { isDancing, isJumping, dancePhase: dancePhase + Math.PI });

  // Arms swing opposite to same-side legs (Front/Near arm matches Back leg; Back/Far arm matches Front leg!)
  const armBack = computeDoozieArmPose(stride, walkW, { isBack: true, isDancing, isJumping, celebrating, breath, time });
  const armFront = computeDoozieArmPose(stride + Math.PI, walkW, { isBack: false, isDancing, isJumping, celebrating, breath, time });

  // Slight hip narrowing while walking in 3/4 view so legs step smoothly along a natural line
  const hipSpread = 28 - walkW * 10;
  const pelvisY = -228;

  const drawLeg = (hipX, pose, thighName, shinName, sneakerName) => {
    ctx.save();
    ctx.translate(hipX, pelvisY - 12);
    ctx.rotate(pose.hip);
    // Knee joint
    ctx.save();
    ctx.translate(0, 84);
    ctx.rotate(pose.knee);
    // Ankle joint: sneaker drawn behind shin cuff so striped sock tucks seamlessly inside cuffed denim!
    ctx.save();
    ctx.translate(0, 82);
    ctx.rotate(pose.ankle);
    drawDooziePart(ctx, sneakerName);
    ctx.restore();
    drawDooziePart(ctx, shinName);
    ctx.restore();
    // Thigh drawn over top of shin knee so denim overlaps naturally!
    drawDooziePart(ctx, thighName);
    ctx.restore();
  };

  const drawArm = (shX, shY, pose, upperName, forearmName) => {
    ctx.save();
    ctx.translate(shX, shY);
    ctx.rotate(pose.shoulder);
    // Elbow joint: forearm drawn FIRST behind upper sleeve cuff so skin emerges naturally from the rolled sleeve at ANY elbow angle!
    ctx.save();
    ctx.translate(0, 62);
    ctx.rotate(pose.elbow);
    drawDooziePart(ctx, forearmName);
    ctx.restore();
    drawDooziePart(ctx, upperName);
    ctx.restore();
  };

  ctx.save();
  ctx.translate(x, y - totalLift);
  ctx.scale(facingScale * scale * squashX, scale * squashY);

  // 1. FAR / BACK ARM (viewer's right shoulder +54, clearly visible & drawn behind torso for true 3/4 depth!)
  ctx.save();
  ctx.translate(0, pelvisY);
  ctx.rotate(torsoTilt);
  drawArm(54, -152, armBack, 'upperArmBack', 'forearmBack');
  ctx.restore();

  // 2. FAR / BACK LEG (pink puppy patch, slightly shaded)
  drawLeg(hipSpread, legBack, 'thighBack', 'shinBack', 'sneakerBack');

  // 3. NEAR / FRONT LEG (sequin patch)
  drawLeg(-hipSpread, legFront, 'thighFront', 'shinFront', 'sneakerFront');

  // 4. TORSO + HEAD (WITH BOUNCING CURLY PUFFS) + NEAR / FRONT ARM!
  ctx.save();
  ctx.translate(0, pelvisY);
  ctx.rotate(torsoTilt);

  // Torso (clean overalls covering hip pivots)
  drawDooziePart(ctx, 'torso');

  // Head + Twin Bouncing Curly Puffs
  ctx.save();
  ctx.translate(-4, -184);
  ctx.rotate(headTilt);

  // Right (far) curly puff behind head
  ctx.save();
  ctx.translate(98, -148);
  ctx.rotate(puffMotion * 1.15);
  drawDooziePart(ctx, 'puffR');
  ctx.restore();

  // Left (near) curly puff behind head
  ctx.save();
  ctx.translate(-126, -100);
  ctx.rotate(-puffMotion);
  drawDooziePart(ctx, 'puffL');
  ctx.restore();

  // Face + bangs + sparkly puppy-ear headband
  drawDooziePart(ctx, 'head');

  // Cute natural eye blink every ~3.9 seconds!
  const blinkPhase = time % 3900;
  if (blinkPhase > 3770 && blinkPhase < 3890) {
    ctx.fillStyle = '#cf865e';
    ctx.beginPath();
    ctx.ellipse(-40, -92, 27, 25, 0, 0, Math.PI * 2);
    ctx.ellipse(58, -112, 27, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3d1f16';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-40, -94, 20, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(58, -114, 20, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.restore();

  // 5. NEAR / FRONT ARM (viewer's left shoulder -48, drawn cleanly in front of torso with smooth elbow bend!)
  const frontForearmSprite = armFront.openHand ? 'forearmFront' : 'forearmWalkFront';
  drawArm(-48, -152, armFront, 'upperArmFront', frontForearmSprite);

  ctx.restore();
  ctx.restore();

  return totalLift;
}

function drawDoozieAnimated(ctx, actor, baseHeight, time, { isDancing, bigJump, resting, inElevator, celebrating }) {
  const useRig = imgReady(doozieRigImg);
  const fallbackImg = characterImages.doozie;
  if (!useRig && !imgReady(fallbackImg)) return;

  const depthScale = inElevator ? 0.94 : getDepthScale(actor.floor, actor.y);
  const height = baseHeight * depthScale;
  const speedRatio = inElevator ? 0 : actor.speedRatio;
  const walkW = Math.min(1, speedRatio * 1.45);
  const approxLift = Math.max(0, bigJump + (isDancing ? Math.abs(Math.sin(time / 145)) * 22 : 0) + walkW * 8);

  drawShadow(ctx, actor.x, actor.y, height * 0.24, approxLift);

  let lift = approxLift;
  if (useRig) {
    lift = drawDoozieRiggedBody(ctx, actor.x, actor.y, height, time, actor, {
      isDancing,
      celebrating,
      bigJump,
      inElevator,
    });
  } else {
    const scale = height / 765;
    const facingScale = Math.abs(actor.visualFacing) < 0.08 ? (actor.facing >= 0 ? 0.08 : -0.08) : actor.visualFacing;
    ctx.save();
    ctx.translate(actor.x, actor.y - lift);
    ctx.scale(facingScale * scale, scale);
    ctx.drawImage(fallbackImg, -300, -768, 600, 800);
    ctx.restore();
  }

  if (actor.wornIcon) {
    drawObj(ctx, actor.wornIcon, actor.x, actor.y - lift - height * 0.96 + Math.sin(time / 380) * 3, height * 0.28);
  }
  if (actor.heldIcon) {
    drawObj(ctx, actor.heldIcon, actor.x + (actor.facing || 1) * height * 0.30, actor.y - lift - height * 0.42, height * 0.26);
  }
  if (resting) drawObj(ctx, 'luna', actor.x + 54, actor.y - height - 6, 48);
}

// Realistic 4-frame sprite-sheet walking animation for Puggie (puggie-walk.png) with 2.5D depth scaling!
function drawPuggieAnimated(ctx, actor, baseHeight, time, { isDancing, bigJump, resting, inElevator }) {
  const depthScale = inElevator ? 0.94 : getDepthScale(actor.floor, actor.y);
  const height = baseHeight * depthScale;
  const speedRatio = inElevator ? 0 : actor.speedRatio;
  const walking = speedRatio > 0.08 && imgReady(puggieWalkSheet);
  const stride = actor.stridePhase;
  const strideLift = walking ? Math.abs(Math.cos(stride)) * 5 * depthScale : 0;
  const danceHop = isDancing ? Math.abs(Math.sin(time / 145 + 0.8)) * 22 : 0;
  const lift = bigJump + danceHop + strideLift;

  drawShadow(ctx, actor.x, actor.y, height * 0.3, lift);

  const breathScale = 1 + Math.sin(time / 1150 + 1) * 0.014;
  const lean = isDancing ? Math.sin(time / 170) * 0.08 : speedRatio * 0.04;
  const facingScale = Math.abs(actor.visualFacing) < 0.08 ? (actor.facing >= 0 ? 0.08 : -0.08) : actor.visualFacing;

  ctx.save();
  ctx.translate(actor.x, actor.y - lift);
  ctx.scale(facingScale, breathScale);
  ctx.rotate(lean);

  if (walking) {
    const frameIndex = ((Math.floor((stride / (Math.PI * 2)) * 4) % 4) + 4) % 4;
    const fw = puggieWalkSheet.naturalWidth / 4;
    const fh = puggieWalkSheet.naturalHeight;
    const drawW = (height * fw) / fh;
    ctx.drawImage(puggieWalkSheet, frameIndex * fw, 0, fw, fh, -drawW / 2, -height, drawW, height);
  } else if (imgReady(characterImages.puggie)) {
    const img = characterImages.puggie;
    const drawW = (height * img.naturalWidth) / img.naturalHeight;
    ctx.drawImage(img, -drawW / 2, -height, drawW, height);
  }

  ctx.restore();

  if (actor.wornIcon) {
    drawObj(ctx, actor.wornIcon, actor.x, actor.y - lift - height * 0.95 + Math.sin(time / 380) * 3, height * 0.32);
  }
  if (actor.heldIcon) {
    drawObj(ctx, actor.heldIcon, actor.x + (actor.facing || 1) * height * 0.34, actor.y - lift - height * 0.42, height * 0.28);
  }
  if (resting) drawObj(ctx, 'luna', actor.x + 48, actor.y - height - 6, 46);
}

// Articulated 60fps rigged renderer for Musican (pumping rainbow arm, flopping purple ears, wagging tail, stepping feet!)
function drawMusicanRigged(ctx, npc, height, time, { happy, dancing, playing }) {
  const scale = height / 520;
  const grooveSpeed = happy || dancing ? 120 : playing ? 190 : 280;
  const beat = time / grooveSpeed;
  const walkStep = npc.speedRatio > 0.08 ? Math.sin(npc.stridePhase) * 0.28 * npc.speedRatio : Math.sin(beat) * (dancing || happy ? 0.24 : 0.08);
  const armPump = (happy || dancing ? 0.42 : playing ? 0.3 : 0.16) * Math.sin(beat) + npc.speedRatio * Math.sin(npc.stridePhase) * 0.28;
  const earFlop = Math.sin(beat - 0.5) * (happy || dancing ? 0.24 : 0.11);
  const tailWag = Math.sin(time / (happy || dancing ? 110 : 260)) * 0.22;

  ctx.save();
  ctx.scale(scale, scale);

  // Tail behind body
  ctx.save();
  ctx.translate(-134, -138);
  ctx.rotate(tailWag);
  ctx.drawImage(musicanRigImg, 820, 120, 162, 70, -148, -32, 162, 70);
  ctx.restore();

  // Stepping feet
  ctx.save();
  ctx.translate(-62, -74);
  ctx.rotate(-walkStep);
  ctx.drawImage(musicanRigImg, 510, 230, 145, 130, -68, -46, 145, 130);
  ctx.restore();

  ctx.save();
  ctx.translate(106, -74);
  ctx.rotate(walkStep);
  ctx.drawImage(musicanRigImg, 665, 230, 160, 130, -71, -46, 160, 130);
  ctx.restore();

  // Raised pumping rainbow arm behind right shoulder
  ctx.save();
  ctx.translate(98, -320);
  ctx.rotate(armPump);
  ctx.drawImage(musicanRigImg, 510, 0, 185, 215, -33, -165, 185, 215);
  ctx.restore();

  // Right purple ear
  ctx.save();
  ctx.translate(12, -468);
  ctx.rotate(earFlop);
  ctx.drawImage(musicanRigImg, 820, 0, 160, 108, -17, -30, 160, 108);
  ctx.restore();

  // Main body + beanie + grooving front rainbow arm
  ctx.drawImage(musicanRigImg, 0, 0, 500, 520, -300, -550, 500, 520);

  // Left purple ear in front
  ctx.save();
  ctx.translate(-182, -395);
  ctx.rotate(-earFlop);
  ctx.drawImage(musicanRigImg, 710, 0, 95, 180, -58, -20, 95, 180);
  ctx.restore();

  ctx.restore();
}

// Articulated 60fps rigged renderer for Crutón (tipping top hat, swinging arms, stepping feet, flopping ear, wagging tail!)
function drawCrutonRigged(ctx, npc, height, time, { happy }) {
  const scale = height / 315;
  const walkStep = npc.speedRatio > 0.08 ? Math.sin(npc.stridePhase) * 0.34 * npc.speedRatio : 0;
  const armSwing = npc.speedRatio > 0.08
    ? Math.sin(npc.stridePhase) * 0.45 * npc.speedRatio
    : Math.sin(time / (happy ? 110 : 520)) * (happy ? 0.42 : 0.14);
  const hatTip = happy
    ? -0.22 - Math.abs(Math.sin(time / 120)) * 0.25
    : Math.sin(npc.stridePhase) * 0.12 * npc.speedRatio + Math.sin(time / 700) * 0.05;
  const hatLift = happy ? Math.abs(Math.sin(time / 120)) * 18 : Math.abs(Math.cos(npc.stridePhase)) * 5 * npc.speedRatio;
  const earFlop = Math.sin(time / (happy ? 120 : 480)) * 0.18;
  const tailWag = Math.sin(time / (happy ? 100 : 250)) * 0.28;

  ctx.save();
  ctx.scale(scale, scale);

  // Wagging tail
  ctx.save();
  ctx.translate(-64, -48);
  ctx.rotate(tailWag);
  ctx.drawImage(crutonRigImg, 410, 150, 64, 40, -50, -20, 64, 40);
  ctx.restore();

  // Stepping brown feet
  ctx.save();
  ctx.translate(-24, -40);
  ctx.rotate(-walkStep);
  ctx.drawImage(crutonRigImg, 230, 175, 78, 58, -37, -12, 78, 58);
  ctx.restore();

  ctx.save();
  ctx.translate(46, -44);
  ctx.rotate(walkStep);
  ctx.drawImage(crutonRigImg, 315, 175, 78, 58, -36, -14, 78, 58);
  ctx.restore();

  // Left & Right stubby brown arms
  ctx.save();
  ctx.translate(-92, -110);
  ctx.rotate(-armSwing);
  ctx.drawImage(crutonRigImg, 410, 70, 82, 66, -66, -30, 82, 66);
  ctx.restore();

  ctx.save();
  ctx.translate(96, -140);
  ctx.rotate(armSwing);
  ctx.drawImage(crutonRigImg, 505, 70, 64, 76, -12, -44, 64, 76);
  // Crutón's official silver wrench right in his animated paw!
  ctx.save();
  ctx.translate(42, -16);
  ctx.rotate(happy ? Math.sin(time / 85) * 0.5 : -0.2);
  ctx.fillStyle = '#d8e0eb';
  ctx.strokeStyle = '#8b96a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-8, -32, 16, 46, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -38, 17, 0.4, Math.PI * 2 - 0.4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Floppy ear
  ctx.save();
  ctx.translate(30, -234);
  ctx.rotate(earFlop);
  ctx.drawImage(crutonRigImg, 410, 0, 88, 56, -16, -42, 88, 56);
  ctx.restore();

  // Square toast body & bowtie
  ctx.drawImage(crutonRigImg, 0, 0, 220, 210, -111, -237, 220, 210);

  // Tipping black top hat on top!
  ctx.save();
  ctx.translate(-66, -194 - hatLift);
  ctx.rotate(hatTip);
  ctx.drawImage(crutonRigImg, 230, 0, 168, 162, -95, -118, 168, 162);
  ctx.restore();

  ctx.restore();
}

// Autonomous living NPC rendering: real 4-frame 3D sprite-sheet animations for 6 NPCs + 60fps skeletal rigs for Musican & Crutón!
function drawNpcAnimated(ctx, npc, baseHeight, time, { dancing }) {
  const animSheet = npcAnimSheets[npc.character];
  const img = characterImages[npc.character];
  if (!imgReady(img) && !imgReady(animSheet)) return;

  const depthScale = getDepthScale(npc.floor, npc.y);
  const height = baseHeight * depthScale;
  const happy = performance.now() < npc.happyUntil;
  const playing = npc.behavior === 'playing';
  const curious = npc.behavior === 'curious';

  const floatLift = npc.floating ? 18 + Math.sin(time / 620 + npc.x * 0.004) * 12 : 0;
  const walkLift = !npc.floating ? npc.speedRatio * Math.abs(Math.cos(npc.stridePhase)) * 9 * depthScale : 0;
  const playBounce = playing ? Math.abs(Math.sin(time / 200)) * 11 : 0;
  const jump = happy
    ? Math.abs(Math.sin(time / 125)) * 28
    : dancing
      ? Math.abs(Math.sin(time / 150)) * 20
      : floatLift + walkLift + playBounce;

  const breath = 1 + Math.sin(time / 1100 + npc.x * 0.002) * 0.022;
  const squashX = happy || playing || dancing
    ? 1 + Math.sin(time / 135) * 0.045
    : 1 - (breath - 1) * 0.7;
  const tilt = happy
    ? Math.sin(time / 105) * 0.11
    : dancing
      ? Math.sin(time / 160) * 0.1
      : curious
        ? Math.sin(time / 290) * 0.075
        : playing
          ? Math.sin(time / 220) * 0.085
          : npc.speedRatio > 0.08
            ? (npc.floating ? 0.1 : Math.sin(npc.stridePhase) * 0.065) * npc.speedRatio
            : Math.sin(time / 1600 + npc.x * 0.003) * 0.028;

  drawShadow(ctx, npc.x, npc.y, height * 0.28, jump);

  if (happy && imgReady(rayosImg)) {
    ctx.save();
    ctx.translate(npc.x, npc.y - height * 0.54);
    ctx.rotate(time / 950);
    ctx.globalAlpha = 0.78;
    ctx.drawImage(rayosImg, -height * 0.9, -height * 0.6, height * 1.8, height * 1.2);
    ctx.restore();
  }

  const facingScale = Math.abs(npc.visualFacing) < 0.08 ? (npc.facing >= 0 ? 0.08 : -0.08) : npc.visualFacing;
  ctx.save();
  ctx.translate(npc.x, npc.y - jump);
  ctx.scale(facingScale * squashX, breath);
  ctx.rotate(tilt);

  if (npc.character === 'musican' && imgReady(musicanRigImg)) {
    drawMusicanRigged(ctx, npc, height, time, { happy, dancing, playing });
  } else if (npc.character === 'cruton' && imgReady(crutonRigImg)) {
    drawCrutonRigged(ctx, npc, height, time, { happy });
  } else if (imgReady(animSheet)) {
    // Real 4-frame 3D animated sprite sheet!
    // Grounded characters cycle with stridePhase while walking and playfully bob through frames when happy/playing;
    // Floating characters (Ensueño, Brillo de mar, Hada Canina) continuously flutter/swim through all 4 frames!
    let frameIndex;
    if (npc.floating) {
      const rate = happy || playing ? 165 : npc.speedRatio > 0.08 ? 195 : 290;
      frameIndex = Math.floor(time / rate + npc.x * 0.01) % 4;
    } else if (npc.speedRatio > 0.06) {
      frameIndex = ((Math.floor((npc.stridePhase / (Math.PI * 2)) * 4) % 4) + 4) % 4;
    } else if (happy || playing || dancing) {
      frameIndex = Math.floor(time / 185) % 4;
    } else {
      // Gentle living idle pose cycle (switches subtly between cheerful idle frames every ~1.2s so they never look frozen!)
      frameIndex = [3, 1, 3, 2][Math.floor((time / 1150 + npc.x * 0.01) % 4)];
    }
    const fw = animSheet.naturalWidth / 4;
    const fh = animSheet.naturalHeight;
    const drawH = height * 1.06;
    const drawW = (drawH * fw) / fh;
    ctx.drawImage(animSheet, frameIndex * fw, 0, fw, fh, -drawW / 2, -drawH, drawW, drawH);
  } else if (imgReady(img)) {
    const w = Math.min((height * img.naturalWidth) / img.naturalHeight, height * 1.38);
    ctx.drawImage(img, -w / 2, -height, w, height);
  }

  ctx.restore();

  if (npc.wornIcon) {
    drawObj(ctx, npc.wornIcon, npc.x, npc.y - jump - height * 0.96 + Math.sin(time / 380) * 3, height * 0.32);
  }
  if (npc.heldIcon) {
    drawObj(ctx, npc.heldIcon, npc.x + (npc.facing || 1) * height * 0.36, npc.y - jump - height * 0.44, height * 0.28);
  }

  // Official Crutón Cardboard Switcheroo Machine sitting beside him! (crouton-gallery4.jpg)
  if (npc.character === 'cruton') {
    const mx = npc.x - npc.facing * 92 * depthScale;
    const my = npc.y;
    const ms = depthScale;
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(ms, ms);
    ctx.fillStyle = '#c89258';
    ctx.strokeStyle = '#996838';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-34, -64, 68, 64, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ff6ec7';
    ctx.fillRect(-34, -22, 16, 22);
    ctx.fillStyle = '#ffe05d';
    ctx.fillRect(18, -20, 16, 14);
    ctx.fillStyle = '#8be878';
    ctx.beginPath();
    ctx.arc(0, -42, 15, Math.PI, Math.PI * 1.5);
    ctx.lineTo(0, -42);
    ctx.fill();
    ctx.fillStyle = '#ff6b5c';
    ctx.beginPath();
    ctx.arc(0, -42, 15, Math.PI * 1.5, 0);
    ctx.lineTo(0, -42);
    ctx.fill();
    const needleA = -Math.PI / 2 + Math.sin(time / (happy ? 90 : 750)) * 0.65;
    ctx.strokeStyle = '#3b2418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(Math.cos(needleA) * 12, -42 + Math.sin(needleA) * 12);
    ctx.stroke();
    ctx.fillStyle = '#242230';
    ctx.strokeStyle = '#ffd559';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -20, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Visual expression bubble (hearts, stars, notes, bubbles, sleepy moon, etc.)
  drawExpressionBubble(ctx, npc.x, npc.y - height - jump, npc.expression, time);
}

export function getDollhouseCameraTransform(viewportW, viewportH, camera) {
  const baseScale = Math.min(viewportW / WORLD_WIDTH, viewportH / WORLD_HEIGHT);
  const scale = baseScale * camera.zoom;
  const tx = viewportW / 2 - camera.x * scale;
  const ty = viewportH / 2 - camera.y * scale;
  return { baseScale, scale, tx, ty };
}

function drawWorldToy(ctx, toy, time, { dragging = false } = {}) {
  const depthScale = getDepthScale(toy.floor, toy.y);
  const lift = dragging ? 56 : toy.airY;
  const size = toy.size * depthScale;
  const s = toy.popScale * (dragging ? 1.18 : 1);
  const shadowScale = Math.max(0.45, 1 - lift / 360);

  ctx.save();
  ctx.fillStyle = 'rgba(62, 46, 58, 0.2)';
  ctx.beginPath();
  ctx.ellipse(toy.x, toy.y + 5, size * 0.36 * shadowScale, size * 0.11 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (toy.role === 'balloon') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(toy.x, toy.y - lift - size * 0.08);
    ctx.quadraticCurveTo(
      toy.x + Math.sin(time / 340 + toy.x * 0.02) * 14,
      toy.y - lift + 30,
      toy.x + Math.sin(time / 480) * 10,
      toy.y - lift + 64,
    );
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(toy.x, toy.y - lift - size * 0.42);
  ctx.rotate(dragging ? Math.sin(time / 95) * 0.12 : toy.rot);
  ctx.scale(s, s);
  drawObj(ctx, toy.icon, 0, 0, size);
  ctx.restore();
}

export function renderDollhouseWorld(ctx, viewportW, viewportH, time, state, particles, draggedToy = null) {
  ctx.save();
  // Seamless sunlit sky & meadow bleed matching casa-doozie-3d.jpg edges cleanly at any screen ratio
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewportH);
  skyGrad.addColorStop(0, '#8dd8fa');
  skyGrad.addColorStop(0.76, '#b4e7fc');
  skyGrad.addColorStop(0.78, '#82bf42');
  skyGrad.addColorStop(1, '#6ba631');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewportW, viewportH);

  const transform = getDollhouseCameraTransform(viewportW, viewportH, state.camera);
  ctx.translate(transform.tx, transform.ty);
  ctx.scale(transform.scale, transform.scale);

  // 1. Giant 4K UHD Tiled 3D Cutaway Doghouse Shell (4032x2268 native tiles -> 5760x3240 world)
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  drawHouseCutawayBase(ctx);

  // 1b. Living 3D exterior cutouts (swaying giant flowers, fluttering leaves, rattling rooftop gumball machine!)
  drawLivingExteriorCutouts(ctx, time, state);

  // 2. Razor-sharp UHD 3D Interior Room Backdrops clipped to EXACT ergonomic curved wall silhouettes!
  drawRoomHDPlates(ctx);

  // 2b. Open 3D arched doorways connecting adjacent rooms (back recessed tunnel & floor bridge!)
  drawFloorDoorwaysBack(ctx, time);

  // 2b2. Room-wide interactive lighting moods (nightlight constellations, disco ball, fashion spotlights, trophy beam!)
  drawRoomAtmosphereOverlays(ctx, time, state);

  // 2c. Interactive Wall Object live animations & discovery badges + Exterior House Decoration effects!
  drawWallPropsEffects(ctx, time, state);
  drawExteriorEffects(ctx, time, state);

  // 3. Ambient house life
  drawAmbientHouseLife(ctx, time, state);

  // 4. Animated Perriascensor cabin
  drawElevatorCabin(ctx, time, state);

  // 5. Tap ripples on the floor & bespoke floor-level persistent/animated art!
  particles.drawRipples(ctx);
  drawWorldInteractionsMidground(ctx, time, state);

  // 6. Unified 2.5D Depth-Sorted Entities (Painter's Algorithm by ground Y!):
  //    3D Mushrooms, 3D-shaded Props, all 8 living NPCs, Crutón, Doozie, and Puggie sort naturally!
  const drawables = [];
  const isDancing = performance.now() < state.danceUntil;

  for (const mush of GARDEN_MUSHROOMS) {
    drawables.push({
      y: mush.y,
      draw: () => drawLivingMushroom(ctx, mush, time, state),
    });
  }

  for (const prop of ALL_PROPS) {
    drawables.push({
      y: prop.kind === 'fairy-tree' ? 2810 : prop.y,
      draw: () => drawProp3D(ctx, prop, time, state, drawObj),
    });
  }

  for (const npc of Object.values(state.npcs)) {
    if (npc.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both')) {
      continue;
    }
    const baseH = npc.character === 'doozie'
      ? 235
      : npc.character === 'musican'
        ? 210
        : npc.character === 'cruton'
          ? 168
          : 186;
    const dancingHere = isDancing && npc.roomId === 'boogie';
    drawables.push({
      y: npc.y,
      draw: () => drawNpcAnimated(ctx, npc, baseH, time, { dancing: dancingHere }),
    });
  }

  const resting = performance.now() < state.restingUntil;
  const celebrating = performance.now() < (state.celebrateUntil || 0);
  const jumpBoost = Math.max(0, (state.bigJumpUntil - performance.now()) / 700);
  const bigJump = jumpBoost > 0 ? Math.sin(jumpBoost * Math.PI) * 125 : 0;
  const flags = { isDancing, bigJump, resting, celebrating, inElevator: state.elevator.riding };

  if (state.companion === 'doozie') {
    drawables.push({
      y: state.player.y,
      draw: () => drawDoozieAnimated(ctx, state.player, 240, time, flags),
    });
  } else if (state.companion === 'both') {
    drawables.push({
      y: state.player.y,
      draw: () => drawDoozieAnimated(ctx, state.player, 232, time, flags),
    });
    drawables.push({
      y: state.buddy.y,
      draw: () => drawPuggieAnimated(ctx, state.buddy, 162, time, { ...flags, resting: false, bigJump: bigJump * 0.92 }),
    });
  } else {
    drawables.push({
      y: state.player.y,
      draw: () => drawPuggieAnimated(ctx, state.player, 184, time, flags),
    });
  }

  // Depth-sorted wandering Hamster Pup hiding around the house!
  if (state.critters?.wanderHamster) {
    const wh = state.critters.wanderHamster;
    const whMeta = HAMSTER_PUPS_META[wh.metaIndex % HAMSTER_PUPS_META.length];
    const whScale = getDepthScale(wh.floor, wh.y) * 1.38;
    const whHappy = performance.now() < wh.happyUntil;
    drawables.push({
      y: wh.y,
      draw: () => {
        drawShadow(ctx, wh.x, wh.y, 28 * whScale, whHappy ? 18 : 0);
        drawHamsterPupSprite(ctx, wh.x, wh.y, whMeta, whScale, time, { happy: whHappy, facing: wh.facing });
      },
    });
  }

  // Loose draggable 3D toys placed from the Bluey-style Right-Edge Prop Drawer!
  if (state.worldToys) {
    for (const toy of state.worldToys) {
      const isDragged = draggedToy === toy;
      drawables.push({
        y: isDragged ? 9999 : toy.y + 4,
        draw: () => drawWorldToy(ctx, toy, time, { dragging: isDragged }),
      });
    }
  }

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // 6a. Front archway crown moldings so characters visually walk THROUGH the doorways!
  drawFloorDoorwaysFront(ctx);

  // 6b. Flying & swimming official critters (Seaquettes in Bubble Zone, Puppy Bee & Butterflies in Puppy Patch!)
  if (state.critters) {
    for (const s of state.critters.seaquettes) drawSeaquette(ctx, s, time);
    for (const bf of state.critters.butterflies) drawInteractiveButterfly(ctx, bf, time);
    drawPuppyBee(ctx, state.critters.puppyBee, time);
  }

  // 7. Translucent elevator doors while riding
  drawElevatorGlassOverlay(ctx, state);

  // 8. Custom real physics effects (rolling rooftop gumballs, mushroom spores, dandelion seeds, petals, popcorn, sound waves, steam!)
  if (state.physics) {
    drawWorldPhysicsForeground(ctx, state.physics, time);
  }

  // 8b. Bespoke foreground interactive micro-surprises (floating lanterns, wish orbs, star-popcorns, sea pearls, glow-pops, sky rocket, fireworks!)
  drawWorldInteractionsForeground(ctx, time, state, drawObj);

  // 9. Foreground particles (interactive bubbles, official confetti, notes, sparkles, water drops!)
  particles.drawForeground(ctx);

  ctx.restore();
  return transform;
}

// ===== SHARED 10-CHARACTER ANIMATED SPRITE RENDERER (USED BY PANORAMIC ROOMS!) =====
export function drawCharacterSprite(ctx, actor, baseHeight, time, {
  dancing = false,
  resting = false,
  celebrating = false,
  dragging = false,
  liftExtra = 0,
  outdoorShadow = false,
} = {}) {
  const now = performance.now();
  const happy = celebrating || now < (actor.happyUntil || 0);
  const scale = actor.depthScale ?? 1;
  const height = baseHeight * scale;
  const dragLift = dragging ? 42 : 0;
  const dragWiggle = dragging ? Math.sin(time / 95) * 0.1 : 0;
  const bounceLift = liftExtra;

  // Clean Bluey-style soft elliptical contact shadow right beneath feet
  const totalShadowLift = dragLift + bounceLift + (actor.floating ? 20 : 0);
  const s = Math.max(0.55, 1 - totalShadowLift / 220);
  ctx.save();
  ctx.fillStyle = outdoorShadow ? 'rgba(46, 98, 34, 0.22)' : 'rgba(62, 46, 58, 0.18)';
  ctx.beginPath();
  ctx.ellipse(actor.x, actor.y + 6, height * 0.27 * s, height * 0.072 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (happy && imgReady(rayosImg)) {
    ctx.save();
    ctx.translate(actor.x, actor.y - height * 0.56 - dragLift);
    ctx.rotate(time / 950);
    ctx.globalAlpha = 0.65;
    ctx.drawImage(rayosImg, -height * 0.85, -height * 0.58, height * 1.7, height * 1.16);
    ctx.restore();
  }

  // Render character body using real 60fps skeletal rigs or 4-frame 3D animated sprite sheets!
  const char = actor.character;
  const fakeActor = {
    ...actor,
    y: actor.y - dragLift - bounceLift,
    floor: 1,
  };

  ctx.save();
  if (dragging) {
    ctx.translate(fakeActor.x, fakeActor.y - height * 0.5);
    ctx.rotate(dragWiggle);
    ctx.scale(1.06, 1.06);
    ctx.translate(-fakeActor.x, -(fakeActor.y - height * 0.5));
  }

  if (char === 'doozie') {
    if (imgReady(doozieRigImg)) {
      drawDoozieRiggedBody(ctx, fakeActor.x, fakeActor.y, height, time, actor, {
        isDancing: dancing,
        celebrating: happy,
        bigJump: 0,
        inElevator: false,
        dragging,
      });
    } else if (imgReady(characterImages.doozie)) {
      const img = characterImages.doozie;
      const w = (height * img.naturalWidth) / img.naturalHeight;
      ctx.drawImage(img, fakeActor.x - w / 2, fakeActor.y - height, w, height);
    }
  } else if (char === 'puggie') {
    const speedRatio = dragging ? 0.5 : (actor.speedRatio || 0);
    const walking = speedRatio > 0.08 && imgReady(puggieWalkSheet);
    const stride = dragging ? time / 110 : (actor.stridePhase || 0);
    const lift = (walking ? Math.abs(Math.cos(stride)) * 6 : 0) + (happy || dancing ? Math.abs(Math.sin(time / 135)) * 24 : 0);
    const breathScale = 1 + Math.sin(time / 1150 + 1) * 0.016;
    const facingScale = Math.abs(actor.visualFacing || 1) < 0.08 ? 1 : (actor.visualFacing || 1);
    ctx.save();
    ctx.translate(fakeActor.x, fakeActor.y - lift);
    ctx.scale(facingScale, breathScale);
    if (walking) {
      const frameIndex = ((Math.floor((stride / (Math.PI * 2)) * 4) % 4) + 4) % 4;
      const fw = puggieWalkSheet.naturalWidth / 4;
      const fh = puggieWalkSheet.naturalHeight;
      const drawW = (height * fw) / fh;
      ctx.drawImage(puggieWalkSheet, frameIndex * fw, 0, fw, fh, -drawW / 2, -height, drawW, height);
    } else if (imgReady(characterImages.puggie)) {
      const img = characterImages.puggie;
      const drawW = (height * img.naturalWidth) / img.naturalHeight;
      ctx.drawImage(img, -drawW / 2, -height, drawW, height);
    }
    ctx.restore();
  } else {
    // All 8 other characters (Musican rig, Crutón rig, or 4-frame 3D animated sprite sheets!)
    const animSheet = npcAnimSheets[char];
    const img = characterImages[char];
    const floatLift = actor.floating ? 18 + Math.sin(time / 600 + actor.x * 0.005) * 12 : 0;
    const walkLift = !actor.floating ? (actor.speedRatio || 0) * Math.abs(Math.cos(actor.stridePhase || 0)) * 9 : 0;
    const jump = happy ? Math.abs(Math.sin(time / 125)) * 28 : dancing ? Math.abs(Math.sin(time / 150)) * 20 : floatLift + walkLift;
    const breath = 1 + Math.sin(time / 1100 + actor.x * 0.003) * 0.02;
    const squashX = happy || dancing ? 1 + Math.sin(time / 135) * 0.04 : 1 - (breath - 1) * 0.65;
    const tilt = happy ? Math.sin(time / 105) * 0.09 : dancing ? Math.sin(time / 160) * 0.08 : (actor.speedRatio || 0) > 0.08 ? Math.sin(actor.stridePhase || 0) * 0.05 : Math.sin(time / 1500 + actor.x * 0.003) * 0.025;
    const facingScale = Math.abs(actor.visualFacing || 1) < 0.08 ? 1 : (actor.visualFacing || 1);

    ctx.save();
    ctx.translate(fakeActor.x, fakeActor.y - jump);
    ctx.scale(facingScale * squashX, breath);
    ctx.rotate(tilt);

    if (char === 'musican' && imgReady(musicanRigImg)) {
      drawMusicanRigged(ctx, actor, height, time, { happy, dancing, playing: happy });
    } else if (char === 'cruton' && imgReady(crutonRigImg)) {
      drawCrutonRigged(ctx, actor, height, time, { happy });
    } else if (imgReady(animSheet)) {
      let frameIndex;
      if (actor.floating) {
        const rate = happy ? 165 : (actor.speedRatio || 0) > 0.08 ? 195 : 290;
        frameIndex = Math.floor(time / rate + actor.x * 0.01) % 4;
      } else if ((actor.speedRatio || 0) > 0.06 || dragging) {
        frameIndex = ((Math.floor(((dragging ? time / 110 : actor.stridePhase) / (Math.PI * 2)) * 4) % 4) + 4) % 4;
      } else if (happy || dancing) {
        frameIndex = Math.floor(time / 185) % 4;
      } else {
        frameIndex = [3, 1, 3, 2][Math.floor((time / 1150 + actor.x * 0.01) % 4)];
      }
      const fw = animSheet.naturalWidth / 4;
      const fh = animSheet.naturalHeight;
      const drawH = height * 1.05;
      const drawW = (drawH * fw) / fh;
      ctx.drawImage(animSheet, frameIndex * fw, 0, fw, fh, -drawW / 2, -drawH, drawW, drawH);
    } else if (imgReady(img)) {
      const w = Math.min((height * img.naturalWidth) / img.naturalHeight, height * 1.38);
      ctx.drawImage(img, -w / 2, -height, w, height);
    }
    ctx.restore();
  }

  // Worn accessory (hat / bow / flower / star) snapped playfully onto character's head!
  if (actor.wornIcon) {
    const hatY = fakeActor.y - height * 0.94 + Math.sin(time / 380) * 3;
    drawObj(ctx, actor.wornIcon, fakeActor.x, hatY, height * 0.30);
  }
  // Held prop tucked right beside their paw!
  if (actor.heldIcon) {
    const handX = fakeActor.x + (actor.facing || 1) * height * 0.32;
    const handY = fakeActor.y - height * 0.42 + Math.sin(time / 320) * 5;
    drawObj(ctx, actor.heldIcon, handX, handY, height * 0.28);
  }

  ctx.restore();

  if (resting) {
    drawObj(ctx, 'luna', fakeActor.x + height * 0.26, fakeActor.y - height - 8, height * 0.22);
  }
  if (actor.expression) {
    drawExpressionBubble(ctx, fakeActor.x, fakeActor.y - height - 8, actor.expression, time);
  }
}

// ===== CLEAN BLUEY: LET'S PLAY!-STYLE INTERACTIVE HOUSE MAP HUB =====
// Keeps the exact iconic Doozie's Doghouse layout with 8 crisp glossy entry bubbles that zoom straight into each wide room!
export const HOUSE_HUB_BUBBLES = [
  { roomId: 'doozie-bedroom', character: 'doozie', x: 2235, y: 1210, r: 162, color: '#ff8cb3' },
  { roomId: 'sweet-dream', character: 'ensueno', x: 3530, y: 1210, r: 162, color: '#a88cf2' },
  { roomId: 'craft', character: 'perricaja', x: 2075, y: 1995, r: 170, color: '#58c9c8' },
  { roomId: 'bubble', character: 'brillo-de-mar', x: 3705, y: 1995, r: 170, color: '#64c6f5' },
  { roomId: 'puppy-patch', character: 'hada-canina', x: 890, y: 2560, r: 178, color: '#7ad86a' },
  { roomId: 'boogie', character: 'musican', x: 2070, y: 2685, r: 170, color: '#9c7ce8' },
  { roomId: 'yummy', character: 'cremita', x: 3705, y: 2685, r: 170, color: '#ff9678' },
  { roomId: 'game', character: 'pixelin', x: 4710, y: 2675, r: 168, color: '#6eaef7' },
];

export function getHouseHubBubbleAt(worldX, worldY) {
  let hit = null;
  let best = Infinity;
  for (const b of HOUSE_HUB_BUBBLES) {
    const d = Math.hypot(worldX - b.x, worldY - b.y);
    if (d <= b.r + 54 && d < best) {
      hit = b;
      best = d;
    }
  }
  return hit;
}

export function renderHouseMapHub(ctx, viewportW, viewportH, time, state, particles, {
  zoom = 1,
  camX = WORLD_WIDTH / 2,
  camY = WORLD_HEIGHT / 2,
  showBubbles = true,
  hoverRoomId = null,
} = {}) {
  ctx.save();
  // Seamless sunny sky & meadow backdrop behind the 16:9 house so ANY screen ratio looks full-bleed!
  const skyGrad = ctx.createLinearGradient(0, 0, 0, viewportH);
  skyGrad.addColorStop(0, '#78ccf7');
  skyGrad.addColorStop(0.76, '#b7e8ff');
  skyGrad.addColorStop(0.77, '#8ad054');
  skyGrad.addColorStop(1, '#68b23c');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, viewportW, viewportH);

  // Fit house cleanly edge-to-edge while keeping all 8 rooms comfortably inside the frame
  const fitScale = Math.min(viewportW / WORLD_WIDTH, viewportH / WORLD_HEIGHT);
  // Gently cover slightly on wide screens (never cropping rooms: rooms span x=560..5050, y=500..3080)
  const coverScale = Math.max(viewportW / WORLD_WIDTH, viewportH / WORLD_HEIGHT);
  const safeMaxScale = Math.min(coverScale, viewportW / 4750, viewportH / 2820);
  const baseScale = Math.max(fitScale, safeMaxScale);
  const scale = baseScale * zoom;
  const tx = viewportW / 2 - camX * scale;
  const ty = viewportH / 2 - camY * scale;

  ctx.translate(tx, ty);
  ctx.scale(scale, scale);

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  drawHouseCutawayBase(ctx);

  // Living animated exterior cutouts (swaying giant flowers, fluttering leaves, rattling rooftop gumball machine!)
  drawLivingExteriorCutouts(ctx, time, state);

  // Crisp HD interior room backdrops inside each cavity
  drawRoomHDPlates(ctx);

  // Active exterior & ambient sparkles (rainbow shimmer, disco glow, underwater porthole fish, waking face!)
  drawExteriorEffects(ctx, time, state);
  drawAmbientHouseLife(ctx, time, state);

  // Living squishy garden mushrooms
  for (const mush of GARDEN_MUSHROOMS) {
    drawLivingMushroom(ctx, mush, time, state);
  }

  // Animated Perriascensor cabin resting neatly in the center
  drawElevatorCabin(ctx, time, state);

  // Rolling gumballs, petals, spores & tap ripples!
  particles.drawRipples(ctx);
  if (state.physics) drawWorldPhysicsForeground(ctx, state.physics, time);
  particles.drawForeground(ctx);

  // 8 Clean, Glossy Bluey: Let's Play!-Style Room Entry Bubbles!
  if (showBubbles) {
    HOUSE_HUB_BUBBLES.forEach((b, idx) => {
      const bob = Math.sin(time / 620 + idx * 0.85) * 14;
      const isHover = hoverRoomId === b.roomId;
      const r = b.r * (isHover ? 1.11 : 1.0);
      const bx = b.x;
      const by = b.y + bob;

      ctx.save();
      // Soft ambient drop shadow
      ctx.fillStyle = 'rgba(46, 40, 68, 0.22)';
      ctx.beginPath();
      ctx.ellipse(bx, by + r + 14, r * 0.72, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Gentle glowing outer halo
      const halo = ctx.createRadialGradient(bx, by, r * 0.75, bx, by, r * 1.32);
      halo.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(bx, by, r * 1.32, 0, Math.PI * 2);
      ctx.fill();

      // Glossy pastel circle fill
      const fill = ctx.createLinearGradient(bx, by - r, bx, by + r);
      fill.addColorStop(0, '#ffffff');
      fill.addColorStop(0.55, '#fffcf2');
      fill.addColorStop(1, `${b.color}55`);
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();

      // Thick crisp white rim + tinted inner ring
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(bx, by, r + 9, 0, Math.PI * 2);
      ctx.stroke();

      // Character portrait cleanly centered inside bubble
      const img = characterImages[b.character];
      if (imgReady(img)) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, r - 6, 0, Math.PI * 2);
        ctx.clip();
        const maxSide = r * 1.72;
        const aspect = img.naturalWidth / img.naturalHeight;
        let dw = maxSide;
        let dh = maxSide;
        if (aspect > 1) dh = dw / aspect;
        else dw = dh * aspect;
        ctx.drawImage(img, bx - dw / 2, by - dh / 2 + 8, dw, dh);
        ctx.restore();
      }

      // Glossy top specular shine
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.beginPath();
      ctx.ellipse(bx, by - r * 0.56, r * 0.56, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  ctx.restore();
  return { scale, tx, ty };
}

import { asset } from './audio.js';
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
  FLOORS,
  getDepthScale,
  HOUSE_ROOMS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './dollhouseWorld.js';

function loadImage(src) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

const houseCutawayImg = loadImage(asset('decoracion/casa-doozie-3d.jpg'));
const rayosImg = loadImage(asset('decoracion/rayos-magicos.png'));
const puggieWalkSheet = loadImage(asset('personajes/puggie-walk.png'));

const roomBackdrops = Object.fromEntries(
  HOUSE_ROOMS.filter((r) => r.backdrop).map((r) => [r.id, loadImage(asset(`habitaciones/${r.backdrop}`))]),
);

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

function imgReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

function drawObj(ctx, name, x, y, size) {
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

function drawElevatorCabin(ctx, time, state) {
  const cabW = 356;
  const cabH = 384;
  const x = ELEVATOR_X;
  const y = state.elevator.y;
  const moving = state.elevator.riding;

  ctx.save();
  ctx.strokeStyle = 'rgba(255, 226, 152, 0.85)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, 945);
  ctx.lineTo(x, y - cabH);
  ctx.stroke();

  const backGrad = ctx.createLinearGradient(x, y - cabH, x, y);
  backGrad.addColorStop(0, '#fff9e4');
  backGrad.addColorStop(1, '#ffd9e9');
  ctx.fillStyle = backGrad;
  ctx.beginPath();
  ctx.roundRect(x - cabW / 2, y - cabH, cabW, cabH, [92, 92, 24, 24]);
  ctx.fill();

  ctx.strokeStyle = moving ? '#ff629a' : '#f07fa4';
  ctx.lineWidth = 15;
  ctx.stroke();

  ctx.fillStyle = '#f59cb7';
  ctx.beginPath();
  ctx.roundRect(x - cabW / 2 - 8, y - 28, cabW + 16, 36, 16);
  ctx.fill();

  // Official Dogavator friendly puppy face & gently wagging ears on the cabin arch!
  const earWag = moving ? Math.sin(time / 95) * 0.24 : Math.sin(time / 900) * 0.06;
  const blink = (time % 4200) > 4060;
  ctx.save();
  ctx.translate(x - 102, y - cabH + 22);
  ctx.rotate(-0.35 - earWag);
  ctx.fillStyle = '#ff8bb3';
  ctx.beginPath();
  ctx.ellipse(0, 18, 22, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(x + 102, y - cabH + 22);
  ctx.rotate(0.35 + earWag);
  ctx.fillStyle = '#ff8bb3';
  ctx.beginPath();
  ctx.ellipse(0, 18, 22, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Smiling face badge on arch
  ctx.fillStyle = '#fff5cc';
  ctx.strokeStyle = '#f07fa4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(x, y - cabH + 26, 78, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (blink) {
    ctx.strokeStyle = '#5c3348';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 34, y - cabH + 22);
    ctx.lineTo(x - 20, y - cabH + 22);
    ctx.moveTo(x + 20, y - cabH + 22);
    ctx.lineTo(x + 34, y - cabH + 22);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5c3348';
    ctx.beginPath();
    ctx.arc(x - 27, y - cabH + 22, 6.5, 0, Math.PI * 2);
    ctx.arc(x + 27, y - cabH + 22, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 29, y - cabH + 20, 2.2, 0, Math.PI * 2);
    ctx.arc(x + 25, y - cabH + 20, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e85b8a';
  ctx.beginPath();
  ctx.ellipse(x, y - cabH + 29, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5c3348';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(x, y - cabH + 34, 10, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.fillStyle = moving ? '#ffe35c' : '#fff0ad';
  ctx.shadowColor = moving ? '#ffe35c' : 'transparent';
  ctx.shadowBlur = moving ? 28 : 0;
  ctx.beginPath();
  ctx.arc(x, y - cabH - 22, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  [1, 2, 3].forEach((lvl) => {
    const fy = FLOORS[lvl].y - 210;
    const isCurrent = state.elevator.floor === lvl && !moving;
    ctx.fillStyle = isCurrent ? '#ffe46b' : 'rgba(255,255,255,0.85)';
    ctx.strokeStyle = isCurrent ? '#e6608c' : '#f1a9c2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ELEVATOR_SHAFT.right - 34, fy, isCurrent ? 22 : 15, 0, Math.PI * 2);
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

// Articulated realistic walking animation for Doozie using her official PNG (600x800):
// Independent swinging legs at the hip + subtle forward lean + 2.5D depth scaling + smooth turn!
function drawDoozieAnimated(ctx, actor, baseHeight, time, { isDancing, bigJump, resting, inElevator }) {
  const img = characterImages.doozie;
  if (!imgReady(img)) return;

  const depthScale = inElevator ? 0.94 : getDepthScale(actor.floor, actor.y);
  const height = baseHeight * depthScale;
  const speedRatio = inElevator ? 0 : actor.speedRatio;
  const stride = actor.stridePhase;
  const strideLift = speedRatio * Math.abs(Math.cos(stride)) * 7 * depthScale;
  const danceHop = isDancing ? Math.abs(Math.sin(time / 150)) * 22 : 0;
  const lift = bigJump + danceHop + strideLift;

  drawShadow(ctx, actor.x, actor.y, height * 0.24, lift);

  const breathScale = 1 + Math.sin(time / 1200) * 0.012;
  const lean = isDancing ? Math.sin(time / 180) * 0.07 : speedRatio * 0.055;
  const scale = height / 760;
  const facingScale = Math.abs(actor.visualFacing) < 0.08 ? (actor.facing >= 0 ? 0.08 : -0.08) : actor.visualFacing;

  ctx.save();
  ctx.translate(actor.x, actor.y - lift);
  ctx.scale(facingScale * scale, scale * breathScale);

  const swing = inElevator ? 0 : Math.sin(stride) * 0.29 * speedRatio;
  const hipY = -242;

  ctx.save();
  ctx.translate(-32, hipY);
  ctx.rotate(-swing);
  ctx.drawImage(img, 205, 510, 92, 258, -63, -8, 92, 258);
  ctx.restore();

  ctx.save();
  ctx.translate(28, hipY);
  ctx.rotate(swing);
  ctx.drawImage(img, 292, 510, 102, 258, -36, -8, 102, 258);
  ctx.restore();

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);
  ctx.drawImage(img, 0, 0, 600, 532, -300, -518, 600, 532);
  ctx.restore();

  ctx.restore();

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

  if (resting) drawObj(ctx, 'luna', actor.x + 48, actor.y - height - 6, 46);
}

// Autonomous living NPC rendering: smooth 2.5D depth scaling, gliding/walking stride, curious lean & expression bubbles!
function drawNpcAnimated(ctx, npc, baseHeight, time, { dancing }) {
  const img = characterImages[npc.character];
  if (!imgReady(img)) return;

  const depthScale = getDepthScale(npc.floor, npc.y);
  const height = baseHeight * depthScale;
  const happy = performance.now() < npc.happyUntil;
  const playing = npc.behavior === 'playing';
  const curious = npc.behavior === 'curious';

  const floatLift = npc.floating ? 14 + Math.sin(time / 680 + npc.x * 0.004) * 10 : 0;
  const walkLift = !npc.floating ? npc.speedRatio * Math.abs(Math.cos(npc.stridePhase)) * 7 * depthScale : 0;
  const playBounce = playing ? Math.abs(Math.sin(time / 220)) * 9 : 0;
  const jump = happy
    ? Math.abs(Math.sin(time / 130)) * 26
    : dancing
      ? Math.abs(Math.sin(time / 155)) * 18
      : floatLift + walkLift + playBounce;

  const breath = 1 + Math.sin(time / 1300 + npc.x * 0.002) * 0.016;
  const tilt = happy
    ? Math.sin(time / 110) * 0.09
    : dancing
      ? Math.sin(time / 170) * 0.08
      : curious
        ? Math.sin(time / 320) * 0.06
        : playing
          ? Math.sin(time / 240) * 0.07
          : npc.speedRatio > 0.08
            ? (npc.floating ? 0.09 : Math.sin(npc.stridePhase) * 0.055) * npc.speedRatio
            : Math.sin(time / 1850 + npc.x * 0.003) * 0.018;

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
  ctx.scale(facingScale, breath);
  ctx.rotate(tilt);
  const w = Math.min((height * img.naturalWidth) / img.naturalHeight, height * 1.38);
  ctx.drawImage(img, -w / 2, -height, w, height);

  // Official Crutón silver wrench held in paw when he's fixing things! (crouton-gallery2.jpg)
  if (npc.character === 'cruton') {
    ctx.save();
    ctx.translate(w * 0.44, -height * 0.42);
    ctx.rotate(happy ? Math.sin(time / 90) * 0.55 : -0.25 + Math.sin(time / 700) * 0.12);
    ctx.fillStyle = '#d8e0eb';
    ctx.strokeStyle = '#8b96a8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-6, -24, 12, 34, 5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -28, 13, 0.4, Math.PI * 2 - 0.4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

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
    // Glitter pink & checkered tape patches!
    ctx.fillStyle = '#ff6ec7';
    ctx.fillRect(-34, -22, 16, 22);
    ctx.fillStyle = '#ffe05d';
    ctx.fillRect(18, -20, 16, 14);
    // Green-to-red dial gauge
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
    // Wiggling needle
    const needleA = -Math.PI / 2 + Math.sin(time / (happy ? 90 : 750)) * 0.65;
    ctx.strokeStyle = '#3b2418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(Math.cos(needleA) * 12, -42 + Math.sin(needleA) * 12);
    ctx.stroke();
    // Lens ring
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

export function renderDollhouseWorld(ctx, viewportW, viewportH, time, state, particles) {
  ctx.save();
  ctx.clearRect(0, 0, viewportW, viewportH);

  const baseScale = viewportW / WORLD_WIDTH;
  const scale = baseScale * state.camera.zoom;
  const tx = viewportW / 2 - state.camera.x * scale;
  const ty = viewportH / 2 - state.camera.y * scale;
  ctx.translate(tx, ty);
  ctx.scale(scale, scale);

  // 1. Giant 3D Cutaway Doghouse Shell (5760x3240)
  if (imgReady(houseCutawayImg)) {
    ctx.drawImage(houseCutawayImg, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  } else {
    ctx.fillStyle = '#bfeaff';
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  }

  // 2. Razor-sharp HD 3D Interior Room Backdrops clipped to EXACT ergonomic curved wall silhouettes!
  drawRoomHDPlates(ctx);

  // 3. Ambient house life
  drawAmbientHouseLife(ctx, time, state);

  // 4. Animated Perriascensor cabin
  drawElevatorCabin(ctx, time, state);

  // 5. Tap ripples on the floor
  particles.drawRipples(ctx);

  // 6. Unified 2.5D Depth-Sorted Entities (Painter's Algorithm by ground Y!):
  //    Props, all 8 living NPCs, Crutón, Doozie, and Puggie sort naturally in front of / behind each other!
  const drawables = [];
  const isDancing = performance.now() < state.danceUntil;

  for (const prop of ALL_PROPS) {
    drawables.push({
      y: prop.y,
      draw: () => drawProp(ctx, prop, time, state),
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
  const jumpBoost = Math.max(0, (state.bigJumpUntil - performance.now()) / 700);
  const bigJump = jumpBoost > 0 ? Math.sin(jumpBoost * Math.PI) * 125 : 0;
  const flags = { isDancing, bigJump, resting, inElevator: state.elevator.riding };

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

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // 6b. Flying & swimming official critters (Seaquettes in Bubble Zone, Puppy Bee & Butterflies in Puppy Patch!)
  if (state.critters) {
    for (const s of state.critters.seaquettes) drawSeaquette(ctx, s, time);
    for (const bf of state.critters.butterflies) drawInteractiveButterfly(ctx, bf, time);
    drawPuppyBee(ctx, state.critters.puppyBee, time);
  }

  // 7. Translucent elevator doors while riding
  drawElevatorGlassOverlay(ctx, state);

  // 8. Foreground particles (interactive bubbles, official confetti, notes, sparkles, water drops!)
  particles.drawForeground(ctx);

  ctx.restore();
}

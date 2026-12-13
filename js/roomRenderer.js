import { asset } from './audio.js';

export const WIDTH = 960;
export const HEIGHT = 540;

function loadImage(src) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

const characterNames = [
  'doozie', 'puggie', 'cremita', 'perricaja', 'ensueno',
  'brillo-de-mar', 'musican', 'pixelin', 'hada-canina', 'cruton',
];
export const characterImages = Object.fromEntries(
  characterNames.map((name) => [name, loadImage(asset(`personajes/${name}.png`))]),
);

const decoImages = {
  rayos: loadImage(asset('decoracion/rayos-magicos.png')),
  corazones: loadImage(asset('decoracion/corazones-fondo.png')),
  huellitas: loadImage(asset('decoracion/patron-huellitas.png')),
};

const objectImages = new Map();
const galleryImages = new Map();

export function objectImage(name) {
  if (!objectImages.has(name)) objectImages.set(name, loadImage(asset(`objetos/${name}.png`)));
  return objectImages.get(name);
}

function galleryImage(file) {
  if (!galleryImages.has(file)) galleryImages.set(file, loadImage(asset(`galeria/${file}`)));
  return galleryImages.get(file);
}

function drawImgReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

function drawObject(ctx, name, x, y, size) {
  const img = objectImage(name);
  if (!drawImgReady(img)) return;
  ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
}

function drawCloud(ctx, x, y, scale = 1, tint = 'rgba(255,255,255,0.92)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = tint;
  ctx.beginPath();
  ctx.arc(0, 14, 24, 0, Math.PI * 2);
  ctx.arc(28, 0, 30, 0, Math.PI * 2);
  ctx.arc(60, 14, 23, 0, Math.PI * 2);
  ctx.roundRect(-8, 12, 76, 24, 12);
  ctx.fill();
  ctx.restore();
}

function drawFlower(ctx, x, y, size, petalColor, centerColor = '#ffd954') {
  ctx.save();
  ctx.fillStyle = petalColor;
  for (let p = 0; p < 5; p++) {
    const a = (p * Math.PI * 2) / 5;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * size * 0.62, y + Math.sin(a) * size * 0.62, size * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.38, 0, Math.PI * 2);
  ctx.fill();
  // Cute smile on singing flower
  ctx.fillStyle = '#754e28';
  ctx.beginPath();
  ctx.arc(x - size * 0.12, y - size * 0.05, Math.max(1.2, size * 0.07), 0, Math.PI * 2);
  ctx.arc(x + size * 0.12, y - size * 0.05, Math.max(1.2, size * 0.07), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFramedGallery(ctx, file, x, y, w, h, borderColor, radius = 20) {
  ctx.save();
  ctx.fillStyle = borderColor;
  ctx.shadowColor = 'rgba(85,55,70,0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.roundRect(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16, radius + 5);
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, radius);
  ctx.clip();
  const img = galleryImage(file);
  if (drawImgReady(img)) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    let sx = 0;
    let sy = 0;
    if (imgRatio > boxRatio) {
      sw = sh * boxRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = sw / boxRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x - w / 2, y - h / 2, w, h);
  } else {
    ctx.fillStyle = '#fff5df';
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
  }
  // Soft glossy sheen
  const sheen = ctx.createLinearGradient(x - w / 2, y - h / 2, x + w / 2, y + h / 2);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.restore();
}

function drawWallBackdrop(ctx, room, time) {
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 340);
  wallGrad.addColorStop(0, room.wallTop);
  wallGrad.addColorStop(1, room.wallBottom);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, WIDTH, 345);

  if (room.id === 'sweet-dream') {
    // Twinkling dreamy sky + pastel clouds
    for (let i = 0; i < 18; i++) {
      const sx = 45 + ((i * 97) % (WIDTH - 90));
      const sy = 26 + ((i * 53) % 210);
      const twinkle = 0.45 + 0.55 * Math.sin(time / 550 + i * 1.4);
      ctx.save();
      ctx.globalAlpha = twinkle;
      ctx.fillStyle = i % 2 === 0 ? '#fff7b2' : '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawCloud(ctx, 68 + Math.sin(time / 3400) * 18, 95, 1.05, 'rgba(255,212,238,0.85)');
    drawCloud(ctx, 735 + Math.cos(time / 3800) * 16, 86, 0.9, 'rgba(255,218,242,0.82)');
    drawFramedGallery(ctx, 'dreampup-gallery2.jpg', 480, 158, 236, 134, '#fff2c9', 62);
    drawObject(ctx, 'luna', 155, 86, 62);
    drawObject(ctx, 'estrella-brillante', 810, 152, 48);
  } else if (room.id === 'doozie-bedroom') {
    // Authentic rainbow wavy wall bands from doozie-sala-oficial.jpg!
    const bands = ['#ffd29d', '#ffb5c8', '#b7e7f5', '#fff2a6', '#e0c6f8'];
    bands.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 28;
      ctx.beginPath();
      const baseY = 58 + i * 44;
      ctx.moveTo(-20, baseY);
      ctx.bezierCurveTo(260, baseY - 48, 660, baseY + 52, WIDTH + 20, baseY - 12);
      ctx.stroke();
    });
    // Cute hanging popsicle lights!
    const pops = [
      { x: 185, y: 72, col: '#5fc8f5' },
      { x: 480, y: 64, col: '#ff708d' },
      { x: 775, y: 74, col: '#ffd24d' },
    ];
    pops.forEach((p, idx) => {
      const sway = Math.sin(time / 1200 + idx) * 2.5;
      ctx.strokeStyle = '#e7a994';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, 0);
      ctx.lineTo(p.x + sway, p.y - 10);
      ctx.stroke();
      ctx.fillStyle = '#e6ad7a';
      ctx.fillRect(p.x + sway - 4, p.y + 18, 8, 16);
      ctx.fillStyle = p.col;
      ctx.beginPath();
      ctx.roundRect(p.x + sway - 18, p.y - 24, 36, 46, 16);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.beginPath();
      ctx.roundRect(p.x + sway - 11, p.y - 16, 7, 26, 4);
      ctx.fill();
    });
    drawFramedGallery(ctx, 'doozie-gallery1.jpg', 480, 182, 186, 112, '#f58ca6', 20);
  } else if (room.id === 'craft') {
    // Giant rainbow crayons standing along the wall (from boxpup-gallery2.jpg!)
    const crayonColors = ['#ff7494', '#ffa45b', '#ffe05d', '#7fe089', '#67d1f5', '#b48bf5'];
    crayonColors.forEach((col, i) => {
      const cx = 92 + i * 155;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(cx - 24, 72, 48, 265, 10);
      ctx.fill();
      // Crayon tip
      ctx.beginPath();
      ctx.moveTo(cx - 20, 74);
      ctx.lineTo(cx, 22);
      ctx.lineTo(cx + 20, 74);
      ctx.closePath();
      ctx.fill();
      // Paper stripe
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(cx - 24, 120, 48, 24);
      ctx.fillRect(cx - 24, 240, 48, 18);
    });
    // Wavy rickrack bunting across the room
    ctx.strokeStyle = '#ff7b9d';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = 20; x <= WIDTH - 20; x += 28) {
      const y = 278 + (x % 56 === 20 ? -9 : 9);
      if (x === 20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    drawFramedGallery(ctx, 'boxpup-gallery1.jpg', 480, 152, 198, 114, '#5ec8c9', 18);
  } else if (room.id === 'bubble') {
    // Authentic pink mermaid-scale scalloped wallpaper (from seaquin-gallery5.jpg!)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 3;
    for (let row = 0; row < 7; row++) {
      for (let col = -1; col < 15; col++) {
        const sx = col * 72 + (row % 2) * 36;
        const sy = row * 52 + 24;
        ctx.beginPath();
        ctx.arc(sx, sy, 36, 0, Math.PI);
        ctx.stroke();
      }
    }
    // Giant round turquoise porthole aquarium window on left-center
    ctx.save();
    ctx.fillStyle = '#6dd4df';
    ctx.beginPath();
    ctx.arc(270, 168, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#fff3f8';
    ctx.stroke();
    const aqGrad = ctx.createRadialGradient(250, 145, 12, 270, 168, 86);
    aqGrad.addColorStop(0, '#9cf5ff');
    aqGrad.addColorStop(1, '#2f9eb3');
    ctx.fillStyle = aqGrad;
    ctx.beginPath();
    ctx.arc(270, 168, 84, 0, Math.PI * 2);
    ctx.fill();
    // Rising ambient bubbles inside porthole
    for (let i = 0; i < 6; i++) {
      const by = 228 - ((time / 24 + i * 28) % 120);
      const bx = 225 + i * 18 + Math.sin(time / 600 + i) * 5;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, 6 + (i % 3) * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    drawFramedGallery(ctx, 'seaquin-gallery5.jpg', 540, 152, 178, 108, '#7adfe6', 54);
  } else if (room.id === 'yummy') {
    // Sweet bakery wallpaper with colorful sprinkles!
    const sprinkleCols = ['#ff7494', '#ffd24d', '#73d6c8', '#b78ef5', '#ff9b61'];
    for (let i = 0; i < 36; i++) {
      const sx = 35 + ((i * 89) % (WIDTH - 70));
      const sy = 25 + ((i * 59) % 275);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate((i % 5) * 0.6);
      ctx.fillStyle = sprinkleCols[i % sprinkleCols.length];
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.roundRect(-8, -3, 16, 6, 3);
      ctx.fill();
      ctx.restore();
    }
    // Round sunny sky window (from creampup-gallery3.jpg!)
    ctx.save();
    ctx.fillStyle = '#9fe2fb';
    ctx.beginPath();
    ctx.arc(230, 158, 76, 0, Math.PI * 2);
    ctx.fill();
    drawCloud(ctx, 188 + Math.sin(time / 2800) * 12, 146, 0.55, 'rgba(255,255,255,0.94)');
    ctx.strokeStyle = '#ff98b2';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.restore();
    // Pastel kitchen tile backsplash behind center
    drawFramedGallery(ctx, 'creampup-gallery3.jpg', 515, 154, 198, 112, '#ff9aa2', 22);
    // Wall shelf with 3D fruit icons
    ctx.fillStyle = '#f5a593';
    ctx.beginPath();
    ctx.roundRect(690, 178, 180, 14, 7);
    ctx.fill();
    drawObject(ctx, 'fresa', 730, 156, 42);
    drawObject(ctx, 'platano', 780, 156, 42);
    drawObject(ctx, 'arandanos', 830, 156, 42);
  } else if (room.id === 'boogie') {
    // Sweeping disco spotlight beams
    const beamColors = ['rgba(255,228,107,0.28)', 'rgba(117,232,255,0.26)', 'rgba(255,128,192,0.28)', 'rgba(182,148,255,0.28)'];
    for (let i = 0; i < 4; i++) {
      const sweep = Math.sin(time / 1100 + i * 1.5) * 90;
      ctx.fillStyle = beamColors[i];
      ctx.beginPath();
      ctx.moveTo(480, 16);
      ctx.lineTo(130 + i * 220 + sweep, 345);
      ctx.lineTo(240 + i * 220 + sweep, 345);
      ctx.closePath();
      ctx.fill();
    }
    // Glowing neon music notes on wall (from swaggywaggy-gallery1.jpg!)
    const drawNeonNote = (nx, ny, col) => {
      ctx.save();
      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 14;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(nx - 14, ny + 18, 10, 0, Math.PI * 2);
      ctx.arc(nx + 18, ny + 12, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(nx - 6, ny + 16);
      ctx.lineTo(nx - 6, ny - 24);
      ctx.lineTo(nx + 26, ny - 30);
      ctx.lineTo(nx + 26, ny + 10);
      ctx.stroke();
      ctx.restore();
    };
    drawNeonNote(150, 130 + Math.sin(time / 700) * 4, '#5ce6ff');
    drawNeonNote(790, 125 + Math.cos(time / 750) * 4, '#ff6ec7');
    drawFramedGallery(ctx, 'swaggywaggy-gallery3.jpg', 480, 152, 206, 114, '#ffe16b', 22);
    // Marquee glowing bulbs along baseboard!
    for (let x = 28; x < WIDTH; x += 48) {
      const glow = 0.55 + 0.45 * Math.sin(time / 240 + x * 0.04);
      ctx.save();
      ctx.globalAlpha = glow;
      ctx.fillStyle = '#ff9be0';
      ctx.shadowColor = '#ff70cc';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(x, 330, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (room.id === 'game') {
    // Official pawprint texture subtly over arcade wall!
    if (drawImgReady(decoImages.huellitas)) {
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.drawImage(decoImages.huellitas, 0, 0, WIDTH, 345);
      ctx.restore();
    }
    // Giant glowing arcade monitor in center
    ctx.fillStyle = '#5373c4';
    ctx.beginPath();
    ctx.roundRect(306, 62, 348, 202, 28);
    ctx.fill();
    drawFramedGallery(ctx, 'gamepup-gallery2.jpg', 480, 163, 310, 168, '#90e2ff', 18);
    // Floating game icons flanking monitor
    drawObject(ctx, 'cohete', 150, 145 + Math.sin(time / 550) * 8, 64);
    drawObject(ctx, 'estrella', 810, 145 + Math.cos(time / 600) * 8, 58);
  } else if (room.outdoors) {
    // Fairytale sunny sky + rainbow arch + drifting clouds + treehouse hill (from doozie-gallery5.jpg!)
    const rbColors = ['#ff7ca8', '#ffae63', '#ffe56b', '#86e388', '#75d4ff', '#b994ff'];
    rbColors.forEach((col, i) => {
      ctx.strokeStyle = col;
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(480, 355, 340 - i * 14, Math.PI, 0);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    drawObject(ctx, 'sol', 112, 82, 74);
    drawCloud(ctx, 210 + Math.sin(time / 4200) * 22, 66, 0.85);
    drawCloud(ctx, 680 + Math.cos(time / 3900) * 18, 58, 0.78);

    // Rolling hills
    ctx.fillStyle = '#9fe27e';
    ctx.beginPath();
    ctx.moveTo(0, 295);
    ctx.quadraticCurveTo(230, 232, 480, 288);
    ctx.quadraticCurveTo(730, 340, WIDTH, 265);
    ctx.lineTo(WIDTH, 355);
    ctx.lineTo(0, 355);
    ctx.closePath();
    ctx.fill();

    // Cute fairy treehouse trunk & pastel flower canopy in background center
    ctx.fillStyle = '#73c66b';
    ctx.beginPath();
    ctx.roundRect(442, 160, 76, 155, 28);
    ctx.fill();
    // Little wooden fairy door
    ctx.fillStyle = '#f287a4';
    ctx.beginPath();
    ctx.roundRect(462, 245, 36, 52, 18);
    ctx.fill();
    ctx.fillStyle = '#ffe596';
    ctx.beginPath();
    ctx.arc(488, 272, 4, 0, Math.PI * 2);
    ctx.fill();
    // Giant pastel flower roof
    drawFlower(ctx, 480, 145, 58, '#c89cf5', '#ffe785');
    drawFlower(ctx, 375, 225, 26, '#ff91b3', '#ffe56b');
    drawFlower(ctx, 595, 220, 28, '#87dcf7', '#ffe56b');
    // Cute spotted mushrooms
    const drawMushroom = (mx, my, capColor) => {
      ctx.fillStyle = '#fff2d8';
      ctx.beginPath();
      ctx.roundRect(mx - 10, my - 12, 20, 28, 6);
      ctx.fill();
      ctx.fillStyle = capColor;
      ctx.beginPath();
      ctx.arc(mx, my - 10, 24, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.arc(mx - 8, my - 20, 4, 0, Math.PI * 2);
      ctx.arc(mx + 7, my - 18, 3.5, 0, Math.PI * 2);
      ctx.fill();
    };
    drawMushroom(175, 308, '#ff86aa');
    drawMushroom(760, 304, '#b08cf2');
  }

  // Soft official hearts accent on indoor walls
  if (!room.outdoors && drawImgReady(decoImages.corazones)) {
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.drawImage(decoImages.corazones, 0, 0, WIDTH, 330);
    ctx.restore();
  }
}

function drawFloor(ctx, room, time, isDancing) {
  if (!room.outdoors) {
    // Cozy cream baseboard
    ctx.fillStyle = '#fff9ee';
    ctx.fillRect(0, 326, WIDTH, 22);
    ctx.fillStyle = 'rgba(180,130,115,0.3)';
    ctx.fillRect(0, 346, WIDTH, 5);
  }

  const floorGrad = ctx.createLinearGradient(0, 348, 0, HEIGHT);
  floorGrad.addColorStop(0, room.floorTop);
  floorGrad.addColorStop(1, room.floorBottom);
  ctx.fillStyle = floorGrad;
  ctx.fillRect(0, 348, WIDTH, HEIGHT - 348);

  if (room.id === 'yummy') {
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 18; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.3)' : 'rgba(255,152,175,0.16)';
        ctx.fillRect(col * 56, 350 + row * 48, 55, 47);
      }
    }
  } else if (room.id === 'boogie') {
    const tilePalette = ['#ff85b3', '#ffe26a', '#6ee7e0', '#b594ff'];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        const pulse = isDancing ? 0.45 + 0.35 * Math.sin(time / 130 + row + col) : 0.22;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = tilePalette[(row + col) % 4];
        ctx.beginPath();
        ctx.roundRect(col * 120 + 8, 360 + row * 56, 106, 46, 12);
        ctx.fill();
        ctx.restore();
      }
    }
  } else if (room.id === 'bubble') {
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 3;
    for (let y = 378; y < HEIGHT; y += 34) {
      ctx.beginPath();
      for (let x = 0; x <= WIDTH; x += 120) {
        const wave = Math.sin(time / 900 + x * 0.02 + y) * 5;
        if (x === 0) ctx.moveTo(x, y + wave);
        else ctx.quadraticCurveTo(x - 60, y - 10 + wave, x, y + wave);
      }
      ctx.stroke();
    }
  } else if (room.outdoors) {
    // Soft sunlit garden path
    ctx.fillStyle = 'rgba(255, 245, 206, 0.58)';
    ctx.beginPath();
    ctx.ellipse(480, 456, 365, 74, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft center play rug (indoors)
  if (!room.outdoors) {
    ctx.fillStyle = 'rgba(255,255,255,0.46)';
    ctx.beginPath();
    ctx.ellipse(480, 456, 325, 64, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `${room.accent}66`;
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.ellipse(480, 456, 310, 54, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawPropBadge(ctx, prop, x, y, time, isNear) {
  const bob = Math.sin(time / 380 + x * 0.02) * 3.5;
  const by = y + bob;
  const r = isNear ? 25 : 21;

  ctx.save();
  if (prop.minigame || isNear) {
    ctx.fillStyle = prop.minigame ? 'rgba(255, 224, 92, 0.45)' : 'rgba(255, 255, 255, 0.5)';
    ctx.beginPath();
    ctx.arc(x, by, r + 7 + Math.sin(time / 240) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = prop.minigame ? '#fff7cf' : 'rgba(255,255,255,0.95)';
  ctx.strokeStyle = prop.minigame ? '#ff6f99' : '#f2b7ca';
  ctx.lineWidth = isNear ? 4 : 3;
  ctx.beginPath();
  ctx.arc(x, by, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (prop.icon) drawObject(ctx, prop.icon, x, by, isNear ? 32 : 26);
  ctx.restore();
}

function drawRoomProp(ctx, room, prop, time, state) {
  const { x, y, kind } = prop;
  const isNear = state.nearestProp === prop;
  const bounceUntil = state.propAnimations.get(prop.id) || 0;
  const activeProg = Math.max(0, (bounceUntil - performance.now()) / 900);
  const popScale = activeProg > 0 ? 1 + Math.sin(activeProg * Math.PI * 3) * 0.08 : 1;

  // Ground shadow
  ctx.fillStyle = 'rgba(72, 54, 58, 0.17)';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, isNear ? 84 : 76, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isNear) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 92, 20, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(popScale, popScale);
  ctx.translate(-x, -y);

  let badgeY = y - 134;

  if (kind === 'dream-bed') {
    // Authentic pastel marshmallow flying cloud-bed from dreampup-gallery2.jpg!
    const floatY = Math.sin(time / 650) * 7 - (activeProg > 0 ? 12 : 0);
    const puffs = [
      { dx: -68, dy: -30, r: 28, c: '#d8f1ff' },
      { dx: -36, dy: -22, r: 32, c: '#e5d4ff' },
      { dx: 0, dy: -20, r: 34, c: '#fff2b8' },
      { dx: 36, dy: -22, r: 32, c: '#f7d1f0' },
      { dx: 68, dy: -30, r: 28, c: '#d2f5dc' },
    ];
    // Pink cozy backrest
    ctx.fillStyle = '#f6a7d3';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 82 + floatY, 124, 54, 24);
    ctx.fill();
    puffs.forEach((pf) => {
      ctx.fillStyle = pf.c;
      ctx.beginPath();
      ctx.arc(x + pf.dx, y + pf.dy + floatY, pf.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(x + pf.dx - 7, y + pf.dy - 9 + floatY, pf.r * 0.35, 0, Math.PI * 2);
      ctx.fill();
    });
    drawObject(ctx, 'estrella-brillante', x, y - 62 + floatY, 36);
    badgeY = y - 122 + floatY;
  } else if (kind === 'doozie-sofa') {
    // Sparkly coral/yellow/pink plush sofa + orange-slice table from doozie-sala-oficial.jpg!
    ctx.fillStyle = '#f26f9a';
    ctx.beginPath();
    ctx.roundRect(x - 90, y - 88, 180, 74, 34);
    ctx.fill();
    ctx.fillStyle = '#ff985e';
    ctx.beginPath();
    ctx.roundRect(x - 84, y - 62, 64, 54, 20);
    ctx.fill();
    ctx.fillStyle = '#ffd55e';
    ctx.beginPath();
    ctx.roundRect(x - 24, y - 64, 62, 56, 20);
    ctx.fill();
    ctx.fillStyle = '#ff72a6';
    ctx.beginPath();
    ctx.roundRect(x + 34, y - 62, 54, 54, 20);
    ctx.fill();
    // Cute orange-slice coffee table in front
    ctx.fillStyle = '#ff9d3b';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 2, 54, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff2c2';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 5, 45, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffae45';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 5, 38, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff5d1';
    ctx.lineWidth = 2;
    for (let s = 0; s < 6; s++) {
      const a = (s * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(x + 2, y - 5);
      ctx.lineTo(x + 2 + Math.cos(a) * 38, y - 5 + Math.sin(a) * 10);
      ctx.stroke();
    }
    badgeY = y - 122;
  } else if (kind === 'wardrobe') {
    ctx.fillStyle = '#f48fa7';
    ctx.beginPath();
    ctx.roundRect(x - 58, y - 132, 116, 132, 22);
    ctx.fill();
    ctx.fillStyle = '#fff2d2';
    ctx.beginPath();
    ctx.roundRect(x - 45, y - 118, 90, 106, 14);
    ctx.fill();
    drawObject(ctx, 'vestido', x, y - 66, 70);
    drawObject(ctx, 'mono', x + 28, y - 102, 30);
    badgeY = y - 154;
  } else if (kind === 'books') {
    ctx.fillStyle = '#a774cb';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 108, 124, 108, 18);
    ctx.fill();
    ctx.fillStyle = '#f8e9ff';
    ctx.beginPath();
    ctx.roundRect(x - 50, y - 96, 100, 84, 10);
    ctx.fill();
    ['#ff88aa', '#ffd562', '#6dd5d0', '#9f8cf5'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x - 42 + i * 22, y - 88, 18, 36, 5);
      ctx.fill();
    });
    drawObject(ctx, 'libros', x, y - 34, 48);
    badgeY = y - 134;
  } else if (kind === 'craft-table') {
    // Craft table with paper, paint palette, and pom-poms!
    ctx.fillStyle = '#9774c9';
    ctx.beginPath();
    ctx.roundRect(x - 62, y - 36, 16, 40, 6);
    ctx.roundRect(x + 46, y - 36, 16, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd175';
    ctx.beginPath();
    ctx.roundRect(x - 84, y - 60, 168, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - 50, y - 98, 96, 46, 10);
    ctx.fill();
    drawObject(ctx, 'paleta-pintor', x - 18, y - 78, 46);
    drawObject(ctx, 'estrella', x + 26, y - 78, 34);
    badgeY = y - 130;
  } else if (kind === 'pompom-stand') {
    // Authentic pom-pom craft pup mannequin from boxpup-gallery1.jpg!
    ctx.fillStyle = '#e0915c';
    ctx.fillRect(x - 6, y - 38, 12, 38);
    ctx.beginPath();
    ctx.ellipse(x, y, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    // White shirt covered in colorful pom-poms
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(x - 44, y - 92, 88, 60, 18);
    ctx.fill();
    // Cute stuffed pup head
    ctx.fillStyle = '#f2b37c';
    ctx.beginPath();
    ctx.arc(x, y - 108, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 22, y - 114, 9, 14, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 22, y - 114, 9, 14, 0.5, 0, Math.PI * 2);
    ctx.fill();
    const pomColors = ['#ff719c', '#ffd44d', '#6cd87e', '#6bcaf5', '#b584f5'];
    for (let i = 0; i < 9; i++) {
      const px = x - 28 + (i % 3) * 28;
      const py = y - 78 + Math.floor(i / 3) * 18;
      ctx.fillStyle = pomColors[(i + Math.floor(time / 500)) % pomColors.length];
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    badgeY = y - 152;
  } else if (kind === 'shell-tub') {
    // Clamshell pearl bathtub
    const tubGrad = ctx.createLinearGradient(x, y - 74, x, y);
    tubGrad.addColorStop(0, '#9df0f2');
    tubGrad.addColorStop(1, '#41b0be');
    ctx.fillStyle = tubGrad;
    ctx.beginPath();
    ctx.roundRect(x - 86, y - 64, 172, 64, 30);
    ctx.fill();
    // Scalloped pearl foam top
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#e8fbff';
      ctx.beginPath();
      ctx.arc(x - 62 + i * 25, y - 62 + Math.sin(time / 420 + i) * 3, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    drawObject(ctx, 'burbujas', x, y - 82, 46);
    badgeY = y - 128;
  } else if (kind === 'shell-mirror') {
    // Dog-ear shell mirror from seaquin-gallery5.jpg!
    ctx.fillStyle = '#f9b3cb';
    ctx.beginPath();
    ctx.ellipse(x - 42, y - 92, 16, 30, -0.35, 0, Math.PI * 2);
    ctx.ellipse(x + 42, y - 92, 16, 30, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0f6';
    ctx.beginPath();
    ctx.roundRect(x - 44, y - 126, 88, 122, 44);
    ctx.fill();
    const mirrorGrad = ctx.createLinearGradient(x - 30, y - 115, x + 30, y - 15);
    mirrorGrad.addColorStop(0, '#d8fbff');
    mirrorGrad.addColorStop(0.5, '#ffffff');
    mirrorGrad.addColorStop(1, '#b6eef7');
    ctx.fillStyle = mirrorGrad;
    ctx.beginPath();
    ctx.ellipse(x, y - 66, 32, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    drawObject(ctx, 'concha', x, y - 122, 34);
    badgeY = y - 160;
  } else if (kind === 'blender') {
    // Bakery counter + animated smoothie blender
    ctx.fillStyle = '#f293a9';
    ctx.beginPath();
    ctx.roundRect(x - 82, y - 58, 164, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#fff5db';
    ctx.beginPath();
    ctx.roundRect(x - 90, y - 70, 180, 20, 10);
    ctx.fill();
    // Blender cup with colorful smoothie layers
    ctx.fillStyle = '#6ec8c4';
    ctx.beginPath();
    ctx.roundRect(x - 28, y - 132, 56, 66, 14);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.beginPath();
    ctx.roundRect(x - 21, y - 122, 42, 46, 8);
    ctx.fill();
    ctx.fillStyle = '#ff7296';
    ctx.fillRect(x - 21, y - 96, 42, 20);
    ctx.fillStyle = '#ffe06b';
    ctx.fillRect(x - 21, y - 108, 42, 12);
    drawObject(ctx, 'fresa', x - 48, y - 82, 34);
    drawObject(ctx, 'vaso', x + 48, y - 84, 38);
    badgeY = y - 160;
  } else if (kind === 'treat-stand') {
    ctx.fillStyle = '#f2a183';
    ctx.beginPath();
    ctx.roundRect(x - 66, y - 56, 132, 58, 16);
    ctx.fill();
    ctx.fillStyle = '#fff5d9';
    ctx.beginPath();
    ctx.roundRect(x - 74, y - 68, 148, 20, 10);
    ctx.fill();
    drawObject(ctx, 'helado', x - 34, y - 92, 44);
    drawObject(ctx, 'sandia', x + 2, y - 86, 40);
    drawObject(ctx, 'paleta', x + 38, y - 92, 42);
    badgeY = y - 134;
  } else if (kind === 'dj-booth') {
    // Purple glowing DJ turntable booth from swaggywaggy-gallery3.jpg!
    ctx.fillStyle = '#6e52b5';
    ctx.beginPath();
    ctx.roundRect(x - 78, y - 82, 156, 82, 22);
    ctx.fill();
    ctx.fillStyle = '#977be0';
    ctx.beginPath();
    ctx.roundRect(x - 86, y - 96, 172, 24, 12);
    ctx.fill();
    // Spinning turntables
    const spin = time / 300;
    [-34, 34].forEach((dx) => {
      ctx.save();
      ctx.translate(x + dx, y - 48);
      ctx.rotate(spin);
      ctx.fillStyle = '#332959';
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6befff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 1.4);
      ctx.stroke();
      ctx.fillStyle = '#ff7eb6';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    if (performance.now() < state.danceUntil) {
      drawObject(ctx, 'notas', x + Math.sin(time / 120) * 10, y - 122, 48);
    }
    badgeY = y - 132;
  } else if (kind === 'rainbow-piano') {
    // Colorful rainbow xylophone-piano
    ctx.fillStyle = '#8b68cc';
    ctx.beginPath();
    ctx.roundRect(x - 76, y - 78, 152, 78, 20);
    ctx.fill();
    const keys = ['#ff6f96', '#ffaa5e', '#ffe05d', '#7ee089', '#67d1f5', '#b994ff'];
    keys.forEach((c, i) => {
      const lift = performance.now() < state.danceUntil ? Math.sin(time / 110 + i) * 4 : 0;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.roundRect(x - 63 + i * 22, y - 66 - lift, 18, 50, 7);
      ctx.fill();
    });
    badgeY = y - 116;
  } else if (kind === 'controller') {
    // Giant playful pastel game controller
    ctx.fillStyle = '#6b8ce8';
    ctx.beginPath();
    ctx.roundRect(x - 84, y - 82, 168, 76, 36);
    ctx.fill();
    ctx.fillStyle = '#a2d9ff';
    ctx.beginPath();
    ctx.roundRect(x - 70, y - 70, 140, 52, 24);
    ctx.fill();
    // D-pad & colorful buttons
    ctx.fillStyle = '#4764b8';
    ctx.fillRect(x - 46, y - 54, 12, 24);
    ctx.fillRect(x - 52, y - 48, 24, 12);
    const btnColors = ['#ff6f96', '#ffe05d', '#6ee089', '#b994ff'];
    btnColors.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x + 24 + (i % 2) * 22, y - 52 + Math.floor(i / 2) * 18, 8, 0, Math.PI * 2);
      ctx.fill();
    });
    badgeY = y - 118;
  } else if (kind === 'trophy-arcade') {
    // Rainbow trophy on glowing pedestal (from gamepup-gallery2.jpg!)
    ctx.fillStyle = '#5c7cd4';
    ctx.beginPath();
    ctx.roundRect(x - 50, y - 58, 100, 58, 16);
    ctx.fill();
    ctx.fillStyle = '#8ef0e8';
    ctx.beginPath();
    ctx.roundRect(x - 58, y - 68, 116, 18, 9);
    ctx.fill();
    drawObject(ctx, 'estrella-brillante', x, y - 102 + Math.sin(time / 450) * 4, 62);
    drawObject(ctx, 'cohete', x + 36, y - 84, 34);
    badgeY = y - 148;
  } else if (kind === 'garden') {
    // Interactive singing flower patch!
    ctx.fillStyle = '#b57b52';
    ctx.beginPath();
    ctx.roundRect(x - 94, y - 34, 188, 38, 18);
    ctx.fill();
    ctx.fillStyle = '#73c66b';
    ctx.beginPath();
    ctx.roundRect(x - 86, y - 38, 172, 14, 7);
    ctx.fill();
    const totalFlowers = 5 + state.gardenBlooms;
    const fColors = ['#ff7da6', '#ffe05d', '#b994ff', '#6ee3de', '#ffa563'];
    for (let i = 0; i < totalFlowers; i++) {
      const fx = x - 68 + (i % 6) * 27;
      const sway = Math.sin(time / 460 + i) * 4;
      const fy = y - 66 - Math.floor(i / 6) * 20 - (i % 2) * 12;
      ctx.strokeStyle = '#47a354';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(fx, y - 34);
      ctx.quadraticCurveTo(fx + sway * 0.5, (y - 34 + fy) / 2, fx + sway, fy);
      ctx.stroke();
      drawFlower(ctx, fx + sway, fy, 13 + (i % 2) * 3, fColors[i % fColors.length]);
    }
    // Fluttering butterfly over the flowers
    const bx = x + Math.sin(time / 680) * 62;
    const by = y - 108 + Math.cos(time / 420) * 14;
    drawObject(ctx, 'mariposa', bx, by, 38);
    badgeY = y - 138;
  } else if (kind === 'watering-can') {
    const tilt = activeProg > 0 ? -0.45 : Math.sin(time / 800) * 0.05;
    ctx.save();
    ctx.translate(x, y - 38);
    ctx.rotate(tilt);
    ctx.fillStyle = '#5ec4e8';
    ctx.beginPath();
    ctx.roundRect(-38, -28, 72, 58, 18);
    ctx.fill();
    ctx.fillStyle = '#9fe9ff';
    ctx.beginPath();
    ctx.roundRect(-62, -16, 30, 12, 6);
    ctx.fill();
    ctx.strokeStyle = '#5ec4e8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(32, 0, 20, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    drawObject(ctx, 'flor', 0, 2, 34);
    ctx.restore();
    badgeY = y - 114;
  } else if (kind === 'elevator' || kind === 'doghouse-door') {
    const isDoor = kind === 'doghouse-door';
    ctx.fillStyle = isDoor ? '#d98462' : '#f27da4';
    ctx.beginPath();
    ctx.roundRect(x - 52, y - 134, 104, 134, [52, 52, 12, 12]);
    ctx.fill();
    ctx.fillStyle = isDoor ? '#ffebd1' : '#fff5fb';
    ctx.beginPath();
    ctx.roundRect(x - 40, y - 120, 80, 114, [40, 40, 8, 8]);
    ctx.fill();
    if (!isDoor) {
      // Elevator sliding door seam & glowing floor indicator
      ctx.strokeStyle = '#f7bdd0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y - 118);
      ctx.lineTo(x, y - 8);
      ctx.stroke();
      ctx.fillStyle = '#ffe36e';
      ctx.beginPath();
      ctx.arc(x, y - 146, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    drawObject(ctx, isDoor ? 'casa' : 'huellita', x, y - 62, 52);
    badgeY = y - 166;
  }

  ctx.restore();

  // Floating icon badge (visual-first for a 4-year-old!)
  drawPropBadge(ctx, prop, x, badgeY, time, isNear);
}

function drawCharacterSprite(ctx, charKey, x, y, height, facing, bounce, excited, time) {
  const img = characterImages[charKey];
  // Ground shadow scales with bounce height
  const shadowScale = Math.max(0.65, 1 - bounce / 65);
  ctx.fillStyle = 'rgba(72, 52, 56, 0.2)';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 38 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  if (excited && drawImgReady(decoImages.rayos)) {
    ctx.save();
    ctx.translate(x, y - height * 0.52);
    ctx.rotate(time / 900);
    ctx.globalAlpha = 0.72;
    ctx.drawImage(decoImages.rayos, -110, -70, 220, 140);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y - bounce);
  if (facing < 0) ctx.scale(-1, 1);
  if (excited) {
    const wiggle = Math.sin(time / 75) * 0.1;
    ctx.rotate(wiggle);
  }
  if (drawImgReady(img)) {
    const w = Math.min((height * img.naturalWidth) / img.naturalHeight, height * 1.4);
    ctx.drawImage(img, -w / 2, -height, w, height);
  }
  ctx.restore();
}

export function renderRoomScene(ctx, room, time, state, particles) {
  drawWallBackdrop(ctx, room, time);
  const isDancing = performance.now() < state.danceUntil;
  drawFloor(ctx, room, time, isDancing);

  // Draw ground tap ripples before props/characters
  particles.drawRipples(ctx);

  // Collect all drawable entities and Y-sort for natural depth
  const drawables = [];

  for (const prop of room.props) {
    drawables.push({
      y: prop.y,
      draw: () => drawRoomProp(ctx, room, prop, time, state),
    });
  }

  // Host character (skip if player is already exploring as Doozie inside Doozie's bedroom to avoid twins!)
  const showHost = !(room.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both'));
  if (showHost) {
    const hx = room.characterPos.x;
    const hy = room.characterPos.y;
    const hostHappy = performance.now() < state.hostHappyUntil;
    const hostBounce = hostHappy
      ? Math.abs(Math.sin(time / 90)) * 22
      : isDancing
        ? Math.abs(Math.sin(time / 110)) * 14
        : Math.sin(time / 440) * 3.5;
    const hostHeight = room.character === 'doozie' ? 148 : 124;
    drawables.push({
      y: hy,
      draw: () => {
        drawCharacterSprite(ctx, room.character, hx, hy, hostHeight, 1, hostBounce, hostHappy, time);
        // Cute friendly wave/heart hint when nearby
        if (hostHappy) drawObject(ctx, 'corazon', hx + 44, hy - hostHeight + 8, 34);
      },
    });
  }

  // Surprise visitor: Crutón!
  if (state.crutonRoomId === room.id) {
    const cx = state.crutonPos.x;
    const cy = state.crutonPos.y;
    const crutonHappy = performance.now() < state.crutonHappyUntil;
    const cbounce = crutonHappy
      ? Math.abs(Math.sin(time / 85)) * 24
      : Math.abs(Math.sin(time / 520)) * 4;
    drawables.push({
      y: cy,
      draw: () => {
        drawCharacterSprite(ctx, 'cruton', cx, cy, 104, -1, cbounce, crutonHappy, time);
        if (crutonHappy) drawObject(ctx, 'estrella-brillante', cx - 36, cy - 94, 32);
      },
    });
  }

  // Player companion(s): Puggie, Doozie, or Both!
  const walking = state.isWalking;
  const resting = performance.now() < state.restingUntil;
  const playerBounce = isDancing
    ? Math.abs(Math.sin(time / 95)) * 18
    : walking
      ? Math.abs(Math.sin(time / 78)) * 8
      : resting
        ? Math.sin(time / 240) * 1.5
        : Math.sin(time / 380) * 2.2;

  if (state.companion === 'doozie') {
    drawables.push({
      y: state.player.y,
      draw: () => {
        drawCharacterSprite(ctx, 'doozie', state.player.x, state.player.y, 146, state.player.facing, playerBounce, isDancing, time);
        if (resting) drawObject(ctx, 'luna', state.player.x + 36, state.player.y - 134, 34);
      },
    });
  } else if (state.companion === 'both') {
    // Doozie leads, Puggie trots joyfully alongside!
    drawables.push({
      y: state.player.y,
      draw: () => {
        drawCharacterSprite(ctx, 'doozie', state.player.x, state.player.y, 142, state.player.facing, playerBounce, isDancing, time);
        if (resting) drawObject(ctx, 'luna', state.player.x + 36, state.player.y - 132, 34);
      },
    });
    const buddyBounce = isDancing
      ? Math.abs(Math.sin(time / 90 + 1)) * 18
      : state.buddyWalking
        ? Math.abs(Math.sin(time / 72 + 1)) * 9
        : Math.sin(time / 360 + 1) * 2.5;
    drawables.push({
      y: state.buddy.y,
      draw: () => {
        drawCharacterSprite(ctx, 'puggie', state.buddy.x, state.buddy.y, 98, state.buddy.facing, buddyBounce, isDancing, time);
      },
    });
  } else {
    drawables.push({
      y: state.player.y,
      draw: () => {
        drawCharacterSprite(ctx, 'puggie', state.player.x, state.player.y, 112, state.player.facing, playerBounce, isDancing, time);
        if (resting) drawObject(ctx, 'luna', state.player.x + 34, state.player.y - 106, 34);
      },
    });
  }

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw();

  // Foreground bubbles, official confetti, sparkles, notes & water drops
  particles.drawForeground(ctx);
}

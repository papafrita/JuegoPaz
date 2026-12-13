import { FLOORS } from './dollhouseWorld.js';

// Official 5 Hamster Pups palette verified from swaggywaggy-gallery9.jpg
export const HAMSTER_PUPS_META = [
  { id: 'hamster-pink', name: 'Perrito Hámster rosa', body: '#f7a5be', ear: '#e85f8c', patch: '#e86f99', muzzle: '#fff0f4' },
  { id: 'hamster-caramel', name: 'Perrito Hámster caramelo', body: '#c78552', ear: '#e5688f', patch: '#b46f3f', muzzle: '#fff1e2' },
  { id: 'hamster-cream', name: 'Perrito Hámster crema', body: '#f7e5b0', ear: '#7b4c2e', patch: '#8d5938', muzzle: '#fff9ea' },
  { id: 'hamster-blonde', name: 'Perrito Hámster doradito', body: '#f2d99b', ear: '#b9884e', patch: '#d5a864', muzzle: '#fff8e5' },
  { id: 'hamster-chestnut', name: 'Perrito Hámster castaño', body: '#a8693c', ear: '#6b3e22', patch: '#8d522c', muzzle: '#faecd9' },
];

// Official 3 Seaquettes verified from seaquin-gallery1.jpg & seaquin-gallery2.jpg
export const SEAQUETTES_META = [
  { id: 'seaquette-purple', name: 'Seaquette morada', skin: '#c496f5', hair: '#ff9675', tail: '#9c6ae8', clip: '#ff6996', clipKind: 'star', baseX: 3440, baseY: 2015, phase: 0 },
  { id: 'seaquette-gold', name: 'Seaquette dorada', skin: '#fae08a', hair: '#ff8cc2', tail: '#f0b843', clip: '#f27289', clipKind: 'shell', baseX: 3715, baseY: 1930, phase: 2.1 },
  { id: 'seaquette-blue', name: 'Seaquette azul', skin: '#9ad3fa', hair: '#b894f5', tail: '#4bb8c4', clip: '#8064d6', clipKind: 'swirl', baseX: 3945, baseY: 2025, phase: 4.2 },
];

// Hide-and-seek spots for the curious wandering Hamster Pup across the Doghouse
export const WANDER_HAMSTER_SPOTS = [
  { roomId: 'doozie-bedroom', floor: 3, x: 2085, y: 1450, place: 'en la habitación de Doozie' },
  { roomId: 'sweet-dream', floor: 3, x: 3390, y: 1452, place: 'en la nube de Ensueño' },
  { roomId: 'craft', floor: 2, x: 1840, y: 2258, place: 'en la Zona de manualidades' },
  { roomId: 'yummy', floor: 1, x: 3960, y: 2962, place: 'en la cocina de Cremita' },
  { roomId: 'game', floor: 1, x: 4545, y: 2960, place: 'en la Zona de juegos de Pixelín' },
  { roomId: 'puppy-patch', floor: 1, x: 605, y: 2955, place: 'en el Jardín de los cachorros' },
];

export function createCritters() {
  const initialSpot = WANDER_HAMSTER_SPOTS[0];
  return {
    // Puppy Bee (official rainbow-striped pup-bee from pixiepup-gallery3.jpg)
    puppyBee: {
      id: 'puppy-bee',
      roomId: 'puppy-patch',
      floor: 1,
      x: 840,
      y: 2540,
      facing: 1,
      phase: 0,
      happyUntil: 0,
      hitRadius: 82,
    },
    // 3 Seaquettes swimming gracefully in the Bubble Zone
    seaquettes: SEAQUETTES_META.map((m) => ({
      ...m,
      roomId: 'bubble',
      floor: 2,
      x: m.baseX,
      y: m.baseY,
      facing: 1,
      happyUntil: 0,
      hitRadius: 72,
    })),
    // 2 interactive fluttering butterflies in Puppy Patch
    butterflies: [
      { id: 'butterfly-1', roomId: 'puppy-patch', floor: 1, x: 620, y: 2450, baseX: 640, baseY: 2450, color1: '#ff7fb8', color2: '#ffe066', phase: 0, happyUntil: 0, hitRadius: 74 },
      { id: 'butterfly-2', roomId: 'puppy-patch', floor: 1, x: 1120, y: 2390, baseX: 1110, baseY: 2390, color1: '#72e3f5', color2: '#c59bff', phase: 2.4, happyUntil: 0, hitRadius: 74 },
    ],
    // 1 curious wandering Hamster Pup hiding around the house (inspired by Ep. 4!)
    wanderHamster: {
      id: 'wander-hamster',
      metaIndex: 2, // Cream pup with brown eye patch!
      spotIndex: 0,
      roomId: initialSpot.roomId,
      floor: initialSpot.floor,
      x: initialSpot.x,
      y: initialSpot.y,
      place: initialSpot.place,
      facing: 1,
      happyUntil: 0,
      relocateAt: 0,
      hitRadius: 74,
    },
    // Ambient glowing porthole fish inside the Bubble Zone circular window
    portholeFish: [
      { cx: 3705, cy: 1938, speed: 0.72, ampX: 68, ampY: 26, phase: 0.4, color: '#ff965a', fin: '#ffe066', size: 18 },
      { cx: 3705, cy: 1966, speed: -0.58, ampX: 56, ampY: 18, phase: 2.3, color: '#ff7db8', fin: '#a3f0ff', size: 15 },
      { cx: 3705, cy: 1916, speed: 0.9, ampX: 48, ampY: 20, phase: 4.1, color: '#ffe066', fin: '#ff8cc2', size: 14 },
    ],
    // Fireflies for Puppy Patch Glow Cruise mode
    fireflies: Array.from({ length: 14 }, (_, i) => ({
      baseX: 340 + ((i * 87) % 1020),
      baseY: 2290 + ((i * 113) % 580),
      phase: i * 0.95,
      speed: 0.65 + (i % 4) * 0.18,
    })),
  };
}

export function relocateWanderHamster(critters) {
  const h = critters.wanderHamster;
  const nextSpotIdx = (h.spotIndex + 1 + Math.floor(Math.random() * (WANDER_HAMSTER_SPOTS.length - 1))) % WANDER_HAMSTER_SPOTS.length;
  const spot = WANDER_HAMSTER_SPOTS[nextSpotIdx];
  h.spotIndex = nextSpotIdx;
  h.metaIndex = (h.metaIndex + 1) % HAMSTER_PUPS_META.length;
  h.roomId = spot.roomId;
  h.floor = spot.floor;
  h.x = spot.x;
  h.y = spot.y;
  h.place = spot.place;
  h.relocateAt = 0;
}

export function updateCritters(delta, time, critters) {
  const now = performance.now();

  // 1. Puppy Bee gentle figure-8 flight over Puppy Patch flowers
  const bee = critters.puppyBee;
  bee.phase += delta * (now < bee.happyUntil ? 3.2 : 1.15);
  const prevBeeX = bee.x;
  const loopBoost = now < bee.happyUntil ? Math.sin(bee.phase * 2.4) * 58 : 0;
  bee.x = 835 + Math.sin(bee.phase * 0.85) * 340;
  bee.y = 2535 + Math.sin(bee.phase * 1.7) * 95 - Math.abs(loopBoost);
  if (Math.abs(bee.x - prevBeeX) > 0.3) bee.facing = bee.x >= prevBeeX ? 1 : -1;

  // 2. 3 Seaquettes graceful swimming in Bubble Zone
  for (const s of critters.seaquettes) {
    const t = time / 1000 + s.phase;
    const prevX = s.x;
    const happySpin = now < s.happyUntil ? Math.sin(time / 90 + s.phase) * 28 : 0;
    s.x = s.baseX + Math.sin(t * 0.85) * 62;
    s.y = s.baseY + Math.cos(t * 1.25) * 34 - Math.abs(happySpin);
    if (Math.abs(s.x - prevX) > 0.15) s.facing = s.x >= prevX ? 1 : -1;
  }

  // 3. Interactive Butterflies in Puppy Patch
  for (const bf of critters.butterflies) {
    const t = time / 1000 + bf.phase;
    const flutterBoost = now < bf.happyUntil ? 68 : 0;
    bf.x = bf.baseX + Math.sin(t * 0.9) * 190;
    bf.y = bf.baseY + Math.cos(t * 1.6) * 56 - flutterBoost * Math.abs(Math.sin(t * 4));
  }

  // 4. Wandering Hamster Pup subtle wiggle + scheduled hop to new room after being celebrated
  const wh = critters.wanderHamster;
  if (wh.relocateAt > 0 && now > wh.relocateAt) {
    relocateWanderHamster(critters);
  }
  const f = FLOORS[wh.floor];
  if (f) {
    wh.facing = Math.sin(time / 1200) >= 0 ? 1 : -1;
  }
}

export function hitTestCritters(critters, x, y) {
  // Check Puppy Bee
  const bee = critters.puppyBee;
  if (Math.hypot(x - bee.x, y - bee.y) <= bee.hitRadius) {
    return { kind: 'puppy-bee', target: bee };
  }
  // Check Seaquettes
  for (const s of critters.seaquettes) {
    if (Math.hypot(x - s.x, y - s.y) <= s.hitRadius) {
      return { kind: 'seaquette', target: s };
    }
  }
  // Check wandering Hamster Pup
  const wh = critters.wanderHamster;
  if (Math.hypot(x - wh.x, y - (wh.y - 30)) <= wh.hitRadius) {
    return { kind: 'wander-hamster', target: wh };
  }
  // Check interactive butterflies
  for (const bf of critters.butterflies) {
    if (Math.hypot(x - bf.x, y - bf.y) <= bf.hitRadius) {
      return { kind: 'butterfly', target: bf };
    }
  }
  return null;
}

// ===== CANONICAL CANVAS 2D ART FOR EVERY OFFICIAL CRITTER =====

export function drawHamsterPupSprite(ctx, x, y, meta, scale = 1, time = 0, { happy = false, facing = 1 } = {}) {
  const bounce = happy ? Math.abs(Math.sin(time / 100)) * 22 : Math.sin(time / 420 + x * 0.02) * 3;
  ctx.save();
  ctx.translate(x, y - bounce);
  ctx.scale(scale * facing, scale);

  // Cute round furry body
  ctx.fillStyle = meta.body;
  ctx.beginPath();
  ctx.ellipse(0, -14, 21, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny paws
  ctx.fillStyle = meta.muzzle;
  ctx.beginPath();
  ctx.arc(-10, -2, 5.5, 0, Math.PI * 2);
  ctx.arc(10, -2, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Round head
  ctx.fillStyle = meta.body;
  ctx.beginPath();
  ctx.arc(0, -34, 21, 0, Math.PI * 2);
  ctx.fill();

  // Floppy puppy ears
  ctx.fillStyle = meta.ear;
  ctx.beginPath();
  ctx.ellipse(-20, -40, 8, 13, 0.55, 0, Math.PI * 2);
  ctx.ellipse(20, -40, 8, 13, -0.55, 0, Math.PI * 2);
  ctx.fill();

  // Eye patch
  ctx.fillStyle = meta.patch;
  ctx.beginPath();
  ctx.arc(-8, -36, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Soft cream muzzle
  ctx.fillStyle = meta.muzzle;
  ctx.beginPath();
  ctx.ellipse(0, -29, 9.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(255, 130, 165, 0.55)';
  ctx.beginPath();
  ctx.arc(-13, -30, 4.5, 0, Math.PI * 2);
  ctx.arc(13, -30, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (happy curved arcs when celebrating, glossy dots otherwise)
  ctx.fillStyle = '#2a1c1a';
  ctx.strokeStyle = '#2a1c1a';
  ctx.lineWidth = 2.4;
  if (happy) {
    ctx.beginPath();
    ctx.arc(-8, -35, 3.8, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(8, -35, 3.8, Math.PI, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-8, -36, 3.3, 0, Math.PI * 2);
    ctx.arc(8, -36, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-9, -37.2, 1.1, 0, Math.PI * 2);
    ctx.arc(7, -37.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny nose + smile
  ctx.fillStyle = '#6b3a2e';
  ctx.beginPath();
  ctx.ellipse(0, -31.5, 3, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3028';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-2.5, -28.5, 2.5, 0, Math.PI * 0.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(2.5, -28.5, 2.5, Math.PI * 0.15, Math.PI);
  ctx.stroke();

  ctx.restore();
}

export function drawPuppyBee(ctx, bee, time) {
  const now = performance.now();
  const happy = now < bee.happyUntil;
  const wingFlap = Math.sin(time / (happy ? 36 : 55)) * 0.42;
  const tilt = happy ? Math.sin(time / 90) * 0.25 : Math.sin(time / 480) * 0.08;

  ctx.save();
  ctx.translate(bee.x, bee.y);
  ctx.scale(bee.facing, 1);
  ctx.rotate(tilt);

  // Soft magical glow behind Puppy Bee
  ctx.fillStyle = happy ? 'rgba(255, 232, 120, 0.42)' : 'rgba(255, 245, 190, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 0, happy ? 64 : 50, 0, Math.PI * 2);
  ctx.fill();

  // Translucent swirly fairy wings
  ctx.save();
  ctx.translate(-12, -16);
  ctx.rotate(-0.4 + wingFlap);
  ctx.fillStyle = 'rgba(235, 252, 255, 0.72)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-12, -14, 24, 14, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-18, 2, 18, 10, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Little brown bee tail tip
  ctx.fillStyle = '#6f4124';
  ctx.beginPath();
  ctx.moveTo(-34, 4);
  ctx.lineTo(-47, 10);
  ctx.lineTo(-34, 15);
  ctx.closePath();
  ctx.fill();

  // Chubby round yellow bee body clipped for rainbow stripes (exact pixiepup-gallery3.jpg!)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 2, 38, 34, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#ffea75';
  ctx.fill();
  ctx.clip();

  const stripes = ['#ff746c', '#ffa94d', '#7ee36f', '#72d4ff', '#b983ff'];
  stripes.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(-44, -2 + i * 7.2, 88, 6.2);
  });
  ctx.restore();

  // Soft outline
  ctx.strokeStyle = 'rgba(130, 88, 40, 0.25)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 2, 38, 34, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Yellow pom-pom antennae
  ctx.strokeStyle = '#5a3a26';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(8, -28);
  ctx.quadraticCurveTo(14, -46, 20, -48);
  ctx.moveTo(-2, -29);
  ctx.quadraticCurveTo(-4, -45, 2, -50);
  ctx.stroke();
  ctx.fillStyle = '#ffe354';
  ctx.beginPath();
  ctx.arc(21, -49, 6.5, 0, Math.PI * 2);
  ctx.arc(3, -51, 6, 0, Math.PI * 2);
  ctx.fill();

  // Floppy brown puppy ears
  ctx.fillStyle = '#754428';
  ctx.beginPath();
  ctx.ellipse(-6, -24, 9, 13, 0.4, 0, Math.PI * 2);
  ctx.ellipse(26, -20, 8, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Sweet smiling puppy face on front
  ctx.fillStyle = 'rgba(255, 132, 148, 0.55)';
  ctx.beginPath();
  ctx.arc(10, -4, 6.5, 0, Math.PI * 2);
  ctx.arc(31, -4, 5.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#3c241b';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(15, -11, 4.2, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(28, -11, 4.2, Math.PI, 0);
  ctx.stroke();

  ctx.fillStyle = '#e04f75';
  ctx.beginPath();
  ctx.arc(22, -6, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3c241b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(19.5, -2.5, 3, 0, Math.PI * 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(24.5, -2.5, 3, Math.PI * 0.1, Math.PI);
  ctx.stroke();

  ctx.restore();
}

export function drawSeaquette(ctx, s, time) {
  const now = performance.now();
  const happy = now < s.happyUntil;
  const sway = Math.sin(time / 360 + s.phase) * 0.14;

  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.scale(s.facing, 1);
  ctx.rotate(happy ? Math.sin(time / 85) * 0.28 : sway);

  // Curled sparkly seahorse tail (exact seaquin-gallery2.jpg silhouette!)
  ctx.fillStyle = s.tail;
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.quadraticCurveTo(-15, 34, 4, 42);
  ctx.quadraticCurveTo(18, 45, 16, 32);
  ctx.quadraticCurveTo(13, 24, 6, 30);
  ctx.quadraticCurveTo(14, 18, 14, 6);
  ctx.closePath();
  ctx.fill();

  // Sparkling sequins on tail
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(-3, 18, 3, 0, Math.PI * 2);
  ctx.arc(5, 25, 2.5, 0, Math.PI * 2);
  ctx.arc(8, 35, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Little outstretched arms with pearl bracelet
  ctx.fillStyle = s.skin;
  ctx.beginPath();
  ctx.ellipse(-18, 2, 10, 6, -0.45, 0, Math.PI * 2);
  ctx.ellipse(18, 2, 10, 6, 0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(15, 2, 2.6, 0, Math.PI * 2);
  ctx.arc(17, 5, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Floppy glittery ears
  ctx.fillStyle = s.tail;
  ctx.beginPath();
  ctx.ellipse(-25, -16, 9, 17, 0.42, 0, Math.PI * 2);
  ctx.ellipse(25, -16, 9, 17, -0.42, 0, Math.PI * 2);
  ctx.fill();

  // Cute round head
  ctx.fillStyle = s.skin;
  ctx.beginPath();
  ctx.arc(0, -16, 22, 0, Math.PI * 2);
  ctx.fill();

  // Swirly bangs + pearl headband
  ctx.fillStyle = s.hair;
  ctx.beginPath();
  ctx.ellipse(-7, -30, 14, 8, -0.25, 0, Math.PI * 2);
  ctx.ellipse(8, -29, 13, 8, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.arc(i * 5.2, -36 + Math.abs(i) * 1.1, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sea hair clip (starfish / scallop shell / snail swirl)
  ctx.fillStyle = s.clip;
  ctx.beginPath();
  ctx.arc(-13, -32, 6, 0, Math.PI * 2);
  ctx.fill();

  // Big cute eyes & singing "o" mouth
  ctx.fillStyle = '#241c38';
  ctx.beginPath();
  ctx.arc(-8, -16, 4.1, 0, Math.PI * 2);
  ctx.arc(8, -16, 4.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-9.2, -17.5, 1.5, 0, Math.PI * 2);
  ctx.arc(6.8, -17.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Nose & singing smile
  ctx.fillStyle = '#b54a78';
  ctx.beginPath();
  ctx.arc(0, -11, 2.5, 0, Math.PI * 2);
  ctx.fill();
  if (happy) {
    ctx.fillStyle = '#c43e6a';
    ctx.beginPath();
    ctx.ellipse(0, -6.5, 3.6, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#5c2e48';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, -9, 3.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawInteractiveButterfly(ctx, bf, time) {
  const now = performance.now();
  const happy = now < bf.happyUntil;
  const flap = 0.55 + Math.abs(Math.sin(time / (happy ? 55 : 105) + bf.phase)) * 0.5;

  ctx.save();
  ctx.translate(bf.x, bf.y);
  ctx.rotate(Math.sin(time / 400 + bf.phase) * 0.16);

  // Left & right wings
  [-1, 1].forEach((dir) => {
    ctx.save();
    ctx.scale(dir * flap, 1);
    ctx.fillStyle = bf.color1;
    ctx.beginPath();
    ctx.ellipse(16, -9, 19, 14, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bf.color2;
    ctx.beginPath();
    ctx.ellipse(13, 9, 14, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(18, -9, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Body + antennae
  ctx.fillStyle = '#5a3a66';
  ctx.beginPath();
  ctx.ellipse(0, 1, 4.2, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a3a66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, -12);
  ctx.quadraticCurveTo(-8, -22, -11, -21);
  ctx.moveTo(2, -12);
  ctx.quadraticCurveTo(8, -22, 11, -21);
  ctx.stroke();
  ctx.restore();
}

export function drawBubblePortholeFish(ctx, critters, time) {
  // Clip cleanly inside Bubble Zone's circular underwater porthole
  ctx.save();
  ctx.beginPath();
  ctx.arc(3705, 1945, 108, 0, Math.PI * 2);
  ctx.clip();

  for (const fish of critters.portholeFish) {
    const t = (time / 1000) * fish.speed + fish.phase;
    const fx = fish.cx + Math.sin(t) * fish.ampX;
    const fy = fish.cy + Math.cos(t * 1.4) * fish.ampY;
    const dir = Math.cos(t) * fish.speed >= 0 ? 1 : -1;

    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(dir, 1);
    // Tail fin
    ctx.fillStyle = fish.fin;
    ctx.beginPath();
    ctx.moveTo(-fish.size * 0.7, 0);
    ctx.lineTo(-fish.size * 1.45, -fish.size * 0.55);
    ctx.lineTo(-fish.size * 1.45, fish.size * 0.55);
    ctx.closePath();
    ctx.fill();
    // Body
    ctx.fillStyle = fish.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, fish.size, fish.size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cute eye
    ctx.fillStyle = '#241c38';
    ctx.beginPath();
    ctx.arc(fish.size * 0.42, -fish.size * 0.14, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fish.size * 0.46, -fish.size * 0.2, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawPuppyPatchGlowCruise(ctx, critters, time, glowActive) {
  if (!glowActive) return;

  ctx.save();
  // Soft dreamy twilight glow overlay over the outdoor Puppy Patch garden
  const grad = ctx.createRadialGradient(840, 2650, 120, 840, 2650, 760);
  grad.addColorStop(0, 'rgba(72, 42, 138, 0.28)');
  grad.addColorStop(1, 'rgba(32, 22, 82, 0.42)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(140, 2040, 1340, 1080, 48);
  ctx.fill();

  // Floating handmade Glow Cruise lanterns (Ep. 5)
  const lanternColors = ['#ff85b3', '#ffe36e', '#76f0ff', '#c99eff', '#88f2a8'];
  for (let i = 0; i < 6; i++) {
    const lx = 330 + i * 195 + Math.sin(time / 700 + i) * 18;
    const ly = 2290 + (i % 2) * 90 + Math.cos(time / 600 + i * 1.3) * 16;
    const col = lanternColors[i % lanternColors.length];
    ctx.fillStyle = `${col}44`;
    ctx.beginPath();
    ctx.arc(lx, ly, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 22, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.ellipse(lx - 5, ly - 5, 7, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sparkling fireflies
  for (const ff of critters.fireflies) {
    const t = (time / 1000) * ff.speed + ff.phase;
    const fx = ff.baseX + Math.sin(t * 1.2) * 44;
    const fy = ff.baseY + Math.cos(t * 1.5) * 32;
    const pulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.4));
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#fff58c';
    ctx.beginPath();
    ctx.arc(fx, fy, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

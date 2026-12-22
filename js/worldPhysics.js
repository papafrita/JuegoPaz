// Custom per-entity physics & spring animations for La casa de perritos de Doozie!
// Handles:
// - Real gravity/slope-rolling rooftop gumballs bouncing along the doghouse shingles & tail tower
// - Damped harmonic springs for the 3 giant flowers, 3 leaves, 4 garden mushrooms, and gumball machine
// - Drifting bioluminescent mushroom spores, dandelion seed parachutes, fluttering flower petals,
//   parabolic popping popcorn kernels, expanding DJ sound waves, and warm waffle steam!

const GUMBALL_COLORS = [
  { base: '#ff6495', hi: '#ffc2d6', rim: '#c43164' },
  { base: '#ffe052', hi: '#fff8bf', rim: '#c99c18' },
  { base: '#5ce0e6', hi: '#ccfaff', rim: '#209ba6' },
  { base: '#b480ff', hi: '#e6d4ff', rim: '#7442c4' },
  { base: '#6fe082', hi: '#c9ffd2', rim: '#2d9e44' },
  { base: '#ff964f', hi: '#ffd4b5', rim: '#c95c1c' },
];

// Exact world-coordinate roof & ground collision surfaces matching casa-doozie-3d.jpg (5760x3240)
function getRoofCollider(x, y) {
  // 1. Main upper doghouse curved roof dome (x: 1680..4080)
  if (x >= 1660 && x <= 4100 && y < 1260) {
    const dx = (x - 2880) / 1180;
    const surfaceY = 502 + dx * dx * 435;
    const slope = (2 * dx * 435) / 1180; // dy/dx
    return { surfaceY, slope };
  }
  // 2. Right tail-tower curved dome roof (x: 4430..5400)
  if (x >= 4430 && x <= 5400 && y > 1050 && y < 1850) {
    const dx = (x - 4920) / 480;
    const surfaceY = 1412 + dx * dx * 255;
    const slope = (2 * dx * 255) / 480;
    return { surfaceY, slope };
  }
  // 3. Garden & yard grass ground
  const groundY = x < 1520 ? 3015 : x > 5080 ? 3035 : 3060;
  return { surfaceY: groundY, slope: 0 };
}

function makeSpring(stiffness = 150, damping = 8.5) {
  return { val: 0, vel: 0, stiffness, damping };
}

export function createWorldPhysics() {
  return {
    // Damped springs for real 3D world cutouts!
    springs: {
      gumball: makeSpring(220, 7.5),
      'flower-purple': makeSpring(95, 4.8),
      'flower-orange': makeSpring(105, 5.0),
      'flower-striped': makeSpring(120, 5.2),
      'leaf-purple-l': makeSpring(160, 5.5),
      'leaf-purple-r': makeSpring(170, 5.5),
      'leaf-orange': makeSpring(165, 5.4),
      'mush-orange': makeSpring(240, 8.2),
      'mush-purple': makeSpring(260, 8.5),
      'mush-pink': makeSpring(260, 8.5),
      'mush-tiny': makeSpring(290, 8.8),
      // Custom prop springs (sofa cushion bounce, fridge door swing, wardrobe doors, treehouse glow)
      'sofa-bounce': makeSpring(190, 7.0),
      'fridge-door': makeSpring(120, 9.0),
      'wardrobe-doors': makeSpring(115, 8.5),
      'treehouse-swing': makeSpring(75, 3.2),
    },
    gumballs: [],
    gumballQueue: 0,
    gumballQueueTimer: 0,
    spores: [],
    dandelionSeeds: [],
    petals: [],
    popcorn: [],
    soundWaves: [],
    steam: [],
    mushPeekUntil: 0,
    mushPeekId: null,
    fridgeOpenUntil: 0,
    wardrobeOpenUntil: 0,
    treehouseLightUntil: 0,
    runwaySpotUntil: 0,
    dryerBeamUntil: 0,
    tubSplashUntil: 0,
    waffleSteamUntil: 0,
    dinoDriveUntil: 0,
  };
}

export function impulseSpring(phys, id, velocity) {
  const s = phys.springs[id];
  if (s) s.vel += velocity;
}

export function triggerGumballDispenser(phys) {
  phys.gumballQueue = Math.min(phys.gumballQueue + 12, 18);
  phys.gumballQueueTimer = 0;
  impulseSpring(phys, 'gumball', 9.5);
}

export function spawnMushroomSpores(phys, x, y, color = '#ffe878', count = 18) {
  for (let i = 0; i < count; i++) {
    phys.spores.push({
      x: x + (Math.random() - 0.5) * 110,
      y: y - 35 - Math.random() * 45,
      vx: (Math.random() - 0.5) * 58,
      vy: -42 - Math.random() * 68,
      wobble: Math.random() * Math.PI * 2,
      r: 7 + Math.random() * 10,
      color: i % 3 === 0 ? '#ffffff' : color,
      life: 2.2 + Math.random() * 1.4,
      maxLife: 3.6,
    });
  }
}

export function spawnDandelionSeeds(phys, x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    phys.dandelionSeeds.push({
      x: x + (Math.random() - 0.5) * 44,
      y: y - 95 + (Math.random() - 0.5) * 34,
      vx: 38 + Math.random() * 88 * (Math.random() < 0.7 ? 1 : -1),
      vy: -52 - Math.random() * 58,
      wobble: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.5,
      scale: 0.78 + Math.random() * 0.48,
      life: 2.8 + Math.random() * 1.5,
      maxLife: 4.3,
    });
  }
}

export function spawnFlowerPetals(phys, x, y, colors, count = 16) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
    const spd = 95 + Math.random() * 185;
    phys.petals.push({
      x: x + (Math.random() - 0.5) * 120,
      y: y + (Math.random() - 0.5) * 70,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 35,
      wobble: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 4.5,
      size: 18 + Math.random() * 14,
      color: colors[i % colors.length],
      life: 2.4 + Math.random() * 1.3,
      maxLife: 3.7,
    });
  }
}

export function spawnPoppingPopcorn(phys, x, y, count = 14) {
  for (let i = 0; i < count; i++) {
    phys.popcorn.push({
      x: x + (Math.random() - 0.5) * 55,
      y: y - 62,
      vx: (Math.random() - 0.5) * 260,
      vy: -320 - Math.random() * 240,
      floorY: y + 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 9,
      size: 13 + Math.random() * 7,
      bounces: 0,
      life: 2.0 + Math.random() * 0.8,
      maxLife: 2.8,
    });
  }
}

export function spawnSoundWaves(phys, x, y, color = '#6beeff', count = 3) {
  for (let i = 0; i < count; i++) {
    phys.soundWaves.push({
      x,
      y,
      r: 24 + i * 26,
      maxR: 220 + i * 35,
      color,
      alpha: 0.9,
      delay: i * 0.14,
    });
  }
}

export function spawnWarmSteam(phys, x, y, count = 8) {
  for (let i = 0; i < count; i++) {
    phys.steam.push({
      x: x + (Math.random() - 0.5) * 54,
      y: y - 78,
      vx: (Math.random() - 0.5) * 26,
      vy: -55 - Math.random() * 45,
      r: 14 + Math.random() * 12,
      wobble: Math.random() * Math.PI * 2,
      life: 1.4 + Math.random() * 0.7,
      maxLife: 2.1,
    });
  }
}

export function popGumballAt(phys, x, y) {
  for (let i = phys.gumballs.length - 1; i >= 0; i--) {
    const g = phys.gumballs[i];
    if (Math.hypot(x - g.x, y - g.y) <= g.r + 34) {
      phys.gumballs.splice(i, 1);
      return g;
    }
  }
  return null;
}

export function updateWorldPhysics(phys, delta) {
  // 1. Update damped harmonic springs
  for (const s of Object.values(phys.springs)) {
    const acc = -s.stiffness * s.val - s.damping * s.vel;
    s.vel += acc * delta;
    s.val += s.vel * delta;
    if (Math.abs(s.val) < 0.0005 && Math.abs(s.vel) < 0.0005) {
      s.val = 0;
      s.vel = 0;
    }
  }

  // 2. Staggered dispensing from the rooftop gumball chute!
  if (phys.gumballQueue > 0) {
    phys.gumballQueueTimer -= delta;
    if (phys.gumballQueueTimer <= 0) {
      phys.gumballQueue -= 1;
      phys.gumballQueueTimer = 0.085;
      const dir = phys.gumballQueue % 2 === 0 ? -1 : 1;
      const col = GUMBALL_COLORS[phys.gumballQueue % GUMBALL_COLORS.length];
      phys.gumballs.push({
        x: 2880 + dir * 24,
        y: 446,
        vx: dir * (165 + Math.random() * 215),
        vy: -135 - Math.random() * 140,
        r: 22 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        col,
        life: 6.5,
        maxLife: 6.5,
      });
      if (phys.gumballs.length > 34) phys.gumballs.shift();
    }
  }

  // 3. Integrate rolling & bouncing rooftop gumballs along the real curved roof!
  for (let i = phys.gumballs.length - 1; i >= 0; i--) {
    const g = phys.gumballs[i];
    g.life -= delta;
    if (g.life <= 0) {
      phys.gumballs.splice(i, 1);
      continue;
    }
    g.vy += 1280 * delta; // lively gravity
    g.x += g.vx * delta;
    g.y += g.vy * delta;

    const col = getRoofCollider(g.x, g.y);
    if (g.y + g.r > col.surfaceY) {
      g.y = col.surfaceY - g.r;
      // Compute surface tangent & normal from dy/dx = slope
      const invLen = 1 / Math.hypot(1, col.slope);
      const tx = invLen;
      const ty = col.slope * invLen;
      const nx = -ty;
      const ny = tx; // points downward into surface; flip so normal points UP:
      const unx = ty;
      const uny = -tx;

      const vn = g.vx * unx + g.vy * uny;
      if (vn < 0) {
        const bounce = Math.abs(vn) > 120 ? 0.56 : 0.15;
        g.vx -= (1 + bounce) * vn * unx;
        g.vy -= (1 + bounce) * vn * uny;
      }
      // Gravity roll acceleration down the roof slope!
      g.vx += col.slope * 720 * delta;
      // Gentle rolling drag on flat grass
      if (col.slope === 0) g.vx *= Math.pow(0.45, delta);
    }

    g.rot += (g.vx / Math.max(12, g.r)) * delta;
    if (g.x < -80 || g.x > 5840) phys.gumballs.splice(i, 1);
  }

  // 4. Floating bioluminescent mushroom spores
  for (let i = phys.spores.length - 1; i >= 0; i--) {
    const sp = phys.spores[i];
    sp.life -= delta;
    if (sp.life <= 0) { phys.spores.splice(i, 1); continue; }
    sp.wobble += delta * 3.1;
    sp.x += (sp.vx + Math.sin(sp.wobble) * 34) * delta;
    sp.y += sp.vy * delta;
    sp.vy *= Math.pow(0.86, delta);
  }

  // 5. Drifting dandelion seed parachutes
  for (let i = phys.dandelionSeeds.length - 1; i >= 0; i--) {
    const ds = phys.dandelionSeeds[i];
    ds.life -= delta;
    if (ds.life <= 0) { phys.dandelionSeeds.splice(i, 1); continue; }
    ds.wobble += delta * 2.4;
    ds.x += (ds.vx + Math.sin(ds.wobble) * 32) * delta;
    ds.y += (ds.vy + Math.cos(ds.wobble * 1.4) * 18) * delta;
    ds.rot = Math.sin(ds.wobble) * 0.25;
  }

  // 6. Fluttering flower petals
  for (let i = phys.petals.length - 1; i >= 0; i--) {
    const pt = phys.petals[i];
    pt.life -= delta;
    if (pt.life <= 0) { phys.petals.splice(i, 1); continue; }
    pt.wobble += delta * 3.5;
    pt.vy = Math.min(pt.vy + 220 * delta, 165);
    pt.vx *= Math.pow(0.65, delta);
    pt.x += (pt.vx + Math.sin(pt.wobble) * 65) * delta;
    pt.y += pt.vy * delta;
    pt.rot += pt.vrot * delta;
  }

  // 7. Physical popping popcorn kernels
  for (let i = phys.popcorn.length - 1; i >= 0; i--) {
    const pk = phys.popcorn[i];
    pk.life -= delta;
    if (pk.life <= 0) { phys.popcorn.splice(i, 1); continue; }
    pk.vy += 980 * delta;
    pk.x += pk.vx * delta;
    pk.y += pk.vy * delta;
    pk.rot += pk.vrot * delta;
    if (pk.y > pk.floorY) {
      pk.y = pk.floorY;
      pk.vy = -Math.abs(pk.vy) * 0.48;
      pk.vx *= 0.72;
      pk.bounces += 1;
    }
  }

  // 8. Expanding sound waves
  for (let i = phys.soundWaves.length - 1; i >= 0; i--) {
    const sw = phys.soundWaves[i];
    if (sw.delay > 0) { sw.delay -= delta; continue; }
    sw.r += 240 * delta;
    sw.alpha = Math.max(0, 1 - sw.r / sw.maxR);
    if (sw.r >= sw.maxR) phys.soundWaves.splice(i, 1);
  }

  // 9. Warm rising steam puffs
  for (let i = phys.steam.length - 1; i >= 0; i--) {
    const st = phys.steam[i];
    st.life -= delta;
    if (st.life <= 0) { phys.steam.splice(i, 1); continue; }
    st.wobble += delta * 3.2;
    st.x += (st.vx + Math.sin(st.wobble) * 18) * delta;
    st.y += st.vy * delta;
    st.r += 16 * delta;
  }
}

export function drawWorldPhysicsForeground(ctx, phys, time) {
  // 1. Expanding sound waves
  for (const sw of phys.soundWaves) {
    if (sw.delay > 0) continue;
    ctx.save();
    ctx.globalAlpha = sw.alpha * 0.75;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Warm rising waffle/kitchen steam
  for (const st of phys.steam) {
    const alpha = Math.min(1, st.life / 0.6) * 0.55;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fffaf0';
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Bioluminescent glowing mushroom spores
  for (const sp of phys.spores) {
    const alpha = Math.min(1, sp.life / 0.8);
    const pulse = 0.75 + 0.25 * Math.sin(time / 160 + sp.wobble);
    ctx.save();
    ctx.globalAlpha = alpha * pulse;
    const g = ctx.createRadialGradient(sp.x, sp.y, 1, sp.x, sp.y, sp.r * 2.2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.4, sp.color);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r * 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 4. Delicate floating wishing dandelion seed parachutes
  for (const ds of phys.dandelionSeeds) {
    const alpha = Math.min(1, ds.life / 0.9);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(ds.x, ds.y);
    ctx.rotate(ds.rot);
    ctx.scale(ds.scale, ds.scale);
    ctx.fillStyle = 'rgba(255, 245, 195, 0.38)';
    ctx.beginPath();
    ctx.arc(0, -14, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -12);
    for (let k = -3; k <= 3; k++) {
      const a = -Math.PI / 2 + k * 0.26;
      ctx.moveTo(0, -10);
      ctx.lineTo(Math.cos(a) * 18, -10 + Math.sin(a) * 16);
    }
    ctx.stroke();
    ctx.fillStyle = '#fff5c8';
    ctx.beginPath();
    ctx.ellipse(0, 14, 3.5, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Fluttering 3D-shaded flower petals
  for (const pt of phys.petals) {
    const alpha = Math.min(1, pt.life / 0.7);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.scale(1, 0.55 + Math.abs(Math.sin(pt.wobble)) * 0.45);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, pt.size, pt.size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.38)';
    ctx.beginPath();
    ctx.ellipse(-pt.size * 0.24, -pt.size * 0.16, pt.size * 0.42, pt.size * 0.2, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Fluffy buttered 3D popping popcorn puffs
  for (const pk of phys.popcorn) {
    const alpha = Math.min(1, pk.life / 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pk.x, pk.y);
    ctx.rotate(pk.rot);
    ctx.fillStyle = '#f5d26e';
    ctx.beginPath();
    ctx.arc(0, 2, pk.size * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffbe3';
    for (const [dx, dy, r] of [[-0.45, -0.35, 0.62], [0.48, -0.25, 0.58], [0, -0.58, 0.55], [0.22, 0.35, 0.52]]) {
      ctx.beginPath();
      ctx.arc(dx * pk.size, dy * pk.size, r * pk.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Glossy 3D rolling rooftop gumballs / candies!
  for (const g of phys.gumballs) {
    const alpha = Math.min(1, g.life / 0.8);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(g.x, g.y);

    // Subtle soft contact shadow under ball
    ctx.fillStyle = 'rgba(65, 38, 52, 0.22)';
    ctx.beginPath();
    ctx.ellipse(2, g.r * 0.78, g.r * 0.82, g.r * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3D shaded glossy sphere
    const grad = ctx.createRadialGradient(-g.r * 0.32, -g.r * 0.34, g.r * 0.12, 0, 0, g.r);
    grad.addColorStop(0, g.col.hi);
    grad.addColorStop(0.58, g.col.base);
    grad.addColorStop(1, g.col.rim);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, g.r, 0, Math.PI * 2);
    ctx.fill();

    // Cute rotating swirl stripe so you can literally SEE the ball rolling!
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, g.r, 0, Math.PI * 2);
    ctx.clip();
    ctx.rotate(g.rot);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = g.r * 0.28;
    ctx.beginPath();
    ctx.arc(0, 0, g.r * 0.68, 0, Math.PI);
    ctx.stroke();
    ctx.restore();

    // Crisp glossy specular highlight
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(-g.r * 0.34, -g.r * 0.34, g.r * 0.28, g.r * 0.16, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

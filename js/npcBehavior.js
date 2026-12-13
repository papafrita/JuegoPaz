import { FLOORS, HOUSE_ROOMS } from './dollhouseWorld.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

const FLOATING_CHARS = new Set(['ensueno', 'brillo-de-mar', 'hada-canina']);

const PERSONALITY = {
  doozie: { speed: 250, idleIcons: ['corazon', 'huellita', 'vestido'], playIcon: 'estrella-brillante' },
  ensueno: { speed: 185, idleIcons: ['luna', 'nube', 'estrella-brillante'], playIcon: 'nube' },
  perricaja: { speed: 245, idleIcons: ['paleta-pintor', 'arcoiris', 'mono'], playIcon: 'ovillo' },
  'brillo-de-mar': { speed: 215, idleIcons: ['burbujas', 'concha', 'brillos'], playIcon: 'vestido' },
  'hada-canina': { speed: 228, idleIcons: ['flor', 'mariposa', 'estrella-brillante'], playIcon: 'flor' },
  musican: { speed: 235, idleIcons: ['notas', 'perrito', 'estrella-brillante'], playIcon: 'notas' },
  cremita: { speed: 220, idleIcons: ['fresa', 'helado', 'corazon'], playIcon: 'helado' },
  pixelin: { speed: 280, idleIcons: ['mando', 'cohete', 'huellita'], playIcon: 'cohete' },
  cruton: { speed: 230, idleIcons: ['estrella-brillante', 'corazon', 'huellita'], playIcon: 'estrella' },
};

function makeNpcBounds(room) {
  const f = FLOORS[room.floor];
  const padX = room.outdoors ? 170 : 95;
  return {
    minX: Math.max(f.minX + 35, room.bounds.left + padX),
    maxX: Math.min(f.maxX - 35, room.bounds.right - padX),
    minY: f.yBack + 12,
    maxY: f.yFront - 12,
  };
}

export function createNpcActors(initialCruton) {
  const npcs = {};
  HOUSE_ROOMS.forEach((room, idx) => {
    const f = FLOORS[room.floor];
    const roam = makeNpcBounds(room);
    const meta = PERSONALITY[room.character] || PERSONALITY.cruton;
    npcs[room.id] = {
      id: room.id,
      roomId: room.id,
      character: room.character,
      characterName: room.characterName,
      floor: room.floor,
      x: room.hostPos.x,
      y: clamp(f.y - 12, roam.minY, roam.maxY),
      vx: 0,
      vy: 0,
      maxSpeed: meta.speed,
      speedRatio: 0,
      stridePhase: idx * 1.1,
      facing: idx % 2 === 0 ? 1 : -1,
      visualFacing: idx % 2 === 0 ? 1 : -1,
      floating: FLOATING_CHARS.has(room.character),
      roam,
      props: room.props,
      // Behavior state machine: 'idle' | 'walking' | 'playing' | 'curious'
      behavior: 'idle',
      timer: 1.4 + (idx % 4) * 1.15,
      targetX: room.hostPos.x,
      targetY: f.y - 12,
      targetProp: null,
      // Visual emotion/expression bubble (100% picture-based for a 4-year-old!)
      expression: null, // { icon, until, mood: 'happy' | 'curious' | 'play' | 'sleepy' }
      happyUntil: 0,
      curiousCooldown: 0,
      greetedPlayer: false,
    };
  });

  // Crutón wanders freely around his current floor zone near the hall!
  const cf = FLOORS[initialCruton.floor];
  npcs.cruton = {
    id: 'cruton',
    roomId: initialCruton.roomId,
    character: 'cruton',
    characterName: 'Crutón',
    floor: initialCruton.floor,
    x: initialCruton.x,
    y: clamp(initialCruton.y - 10, cf.yBack + 12, cf.yFront - 12),
    vx: 0,
    vy: 0,
    maxSpeed: PERSONALITY.cruton.speed,
    speedRatio: 0,
    stridePhase: 0.7,
    facing: -1,
    visualFacing: -1,
    floating: false,
    roam: {
      minX: clamp(initialCruton.x - 360, cf.minX + 40, cf.maxX - 40),
      maxX: clamp(initialCruton.x + 360, cf.minX + 40, cf.maxX - 40),
      minY: cf.yBack + 12,
      maxY: cf.yFront - 12,
    },
    props: [],
    behavior: 'idle',
    timer: 2.2,
    targetX: initialCruton.x,
    targetY: cf.y - 10,
    targetProp: null,
    expression: null,
    happyUntil: 0,
    curiousCooldown: 0,
    greetedPlayer: false,
  };

  return npcs;
}

export function relocateCrutonNpc(crutonNpc, spot) {
  const cf = FLOORS[spot.floor];
  crutonNpc.roomId = spot.roomId;
  crutonNpc.floor = spot.floor;
  crutonNpc.x = spot.x;
  crutonNpc.y = clamp(cf.y - 10, cf.yBack + 12, cf.yFront - 12);
  crutonNpc.vx = 0;
  crutonNpc.vy = 0;
  crutonNpc.behavior = 'idle';
  crutonNpc.timer = 2.0;
  crutonNpc.roam = {
    minX: clamp(spot.x - 380, cf.minX + 40, cf.maxX - 40),
    maxX: clamp(spot.x + 380, cf.minX + 40, cf.maxX - 40),
    minY: cf.yBack + 12,
    maxY: cf.yFront - 12,
  };
}

export function triggerNpcExpression(npc, icon, mood = 'happy', durationMs = 2400) {
  npc.expression = {
    icon,
    mood,
    until: performance.now() + durationMs,
  };
}

function triggerAutonomousPropPlay(npc, prop, state, particles) {
  const now = performance.now();
  state.propAnimations.set(prop.id, now + 850);
  const meta = PERSONALITY[npc.character] || PERSONALITY.cruton;
  const mood = npc.character === 'ensueno' ? 'sleepy' : 'play';
  triggerNpcExpression(npc, prop.icon || meta.playIcon, mood, 2800);

  // Gentle ambient room life matching each character's official hobbies & quirks!
  if (npc.character === 'brillo-de-mar' && (prop.id === 'bubble-tub' || prop.id === 'jellyfish-dryer')) {
    particles.spawnInteractiveBubbles(prop.x, prop.y - 75, 2);
  } else if (npc.character === 'musican') {
    particles.spawnEmojiBurst('notas', prop.x, prop.y - 95, 2, 110);
    if (prop.id === 'xylophone') state.hamsterPopUntil = now + 2200;
  } else if (npc.character === 'hada-canina') {
    particles.spawnSparkles(prop.x, prop.y - 80, 7, ['#ffe46b', '#ff9ec2', '#a8f09c', '#9eeeff']);
  } else if (npc.character === 'ensueno') {
    particles.spawnSparkles(prop.x, prop.y - 95, 7, ['#fff3a6', '#d8bcff', '#ffffff', '#ffd0ec']);
  } else if (npc.character === 'perricaja') {
    if (prop.id === 'skateboard') state.skateAnimUntil = now + 1800;
    particles.spawnSparkles(prop.x, prop.y - 82, 7, ['#ff719c', '#ffd44d', '#6cd87e', '#6bcaf5']);
  } else if (npc.character === 'cremita') {
    particles.spawnEmojiBurst('corazon', prop.x, prop.y - 90, 2, 95);
  } else if (npc.character === 'pixelin') {
    particles.spawnSparkles(prop.x, prop.y - 88, 7, ['#8ae8ff', '#ffe26b', '#ff8cc8']);
  } else {
    particles.spawnSparkles(prop.x, prop.y - 85, 5);
  }
}

export function updateNpcs(delta, state, particles) {
  const now = performance.now();
  const px = state.player.x;
  const py = state.player.y;
  const pFloor = state.player.floor;

  for (const npc of Object.values(state.npcs)) {
    // Skip Doozie NPC while player is exploring as Doozie/Both
    if (npc.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both')) {
      continue;
    }

    if (npc.curiousCooldown > 0) npc.curiousCooldown -= delta;

    // Clear expired expression bubbles
    if (npc.expression && now > npc.expression.until) {
      npc.expression = null;
    }

    // Proximity awareness: notice Doozie & Puggie walking nearby on the same floor!
    const distToPlayer = npc.floor === pFloor ? Math.hypot(px - npc.x, py - npc.y) : Infinity;
    const isNearPlayer = !state.elevator.riding && distToPlayer < 290;

    if (isNearPlayer && !npc.greetedPlayer && npc.curiousCooldown <= 0 && now > npc.happyUntil) {
      npc.greetedPlayer = true;
      npc.curiousCooldown = 7.0;
      npc.behavior = 'curious';
      npc.timer = 2.4;
      npc.targetProp = null;
      npc.facing = px >= npc.x ? 1 : -1;
      triggerNpcExpression(npc, 'corazon', 'curious', 2400);
    } else if (distToPlayer > 380) {
      npc.greetedPlayer = false;
    }

    let desiredVx = 0;
    let desiredVy = 0;

    if (now < npc.happyUntil) {
      // Celebrating with player — face player happily!
      npc.facing = px >= npc.x ? 1 : -1;
      npc.behavior = 'idle';
      npc.timer = Math.max(npc.timer, 1.2);
    } else if (npc.behavior === 'curious') {
      npc.facing = px >= npc.x ? 1 : -1;
      npc.timer -= delta;
      if (npc.timer <= 0) {
        npc.behavior = 'idle';
        npc.timer = 1.6 + Math.random() * 2.0;
      }
    } else if (npc.behavior === 'playing') {
      npc.timer -= delta;
      if (npc.timer <= 0) {
        npc.behavior = 'idle';
        npc.targetProp = null;
        npc.timer = 1.8 + Math.random() * 2.4;
      }
    } else if (npc.behavior === 'walking') {
      const dx = npc.targetX - npc.x;
      const dy = npc.targetY - npc.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 22) {
        if (npc.targetProp) {
          npc.behavior = 'playing';
          npc.timer = 2.6 + Math.random() * 1.8;
          npc.facing = npc.targetProp.x >= npc.x ? 1 : -1;
          triggerAutonomousPropPlay(npc, npc.targetProp, state, particles);
        } else {
          npc.behavior = 'idle';
          npc.timer = 2.2 + Math.random() * 2.8;
          const meta = PERSONALITY[npc.character] || PERSONALITY.cruton;
          if (Math.random() < 0.55) {
            const icon = meta.idleIcons[Math.floor(Math.random() * meta.idleIcons.length)];
            triggerNpcExpression(npc, icon, npc.character === 'ensueno' ? 'sleepy' : 'happy', 2200);
          }
        }
      } else {
        const approach = clamp(dist / 130, 0.3, 1);
        desiredVx = (dx / dist) * npc.maxSpeed * approach;
        desiredVy = (dy / dist) * npc.maxSpeed * 0.65 * approach;
      }
    } else {
      // 'idle' — calmly rest, then choose a toy to play with or a cozy spot to stroll to!
      npc.timer -= delta;
      if (npc.timer <= 0) {
        const chooseProp = npc.props.length > 0 && Math.random() < 0.65;
        if (chooseProp) {
          const prop = npc.props[Math.floor(Math.random() * npc.props.length)];
          const sideOffset = (Math.random() < 0.5 ? -1 : 1) * 75;
          npc.targetProp = prop;
          npc.targetX = clamp(prop.x + sideOffset, npc.roam.minX, npc.roam.maxX);
          npc.targetY = clamp(prop.y + 18, npc.roam.minY, npc.roam.maxY);
        } else {
          npc.targetProp = null;
          npc.targetX = npc.roam.minX + Math.random() * (npc.roam.maxX - npc.roam.minX);
          npc.targetY = npc.roam.minY + Math.random() * (npc.roam.maxY - npc.roam.minY);
        }
        npc.behavior = 'walking';
      }
    }

    // Smooth 2.5D movement integration
    const accel = Math.hypot(desiredVx, desiredVy) > 10 ? 7.5 : 10.5;
    npc.vx += (desiredVx - npc.vx) * Math.min(1, delta * accel);
    npc.vy += (desiredVy - npc.vy) * Math.min(1, delta * accel);
    if (Math.hypot(desiredVx, desiredVy) < 1 && Math.hypot(npc.vx, npc.vy) < 10) {
      npc.vx = 0;
      npc.vy = 0;
    }

    const prevX = npc.x;
    const prevY = npc.y;
    npc.x = clamp(npc.x + npc.vx * delta, npc.roam.minX, npc.roam.maxX);
    npc.y = clamp(npc.y + npc.vy * delta, npc.roam.minY, npc.roam.maxY);
    const moved = Math.hypot(npc.x - prevX, npc.y - prevY);

    if (Math.abs(npc.vx) > 20) npc.facing = npc.vx > 0 ? 1 : -1;
    npc.visualFacing += (npc.facing - npc.visualFacing) * Math.min(1, delta * 10);
    npc.speedRatio = clamp(Math.hypot(npc.vx, npc.vy) / npc.maxSpeed, 0, 1);

    if (moved > 0.2) {
      npc.stridePhase += (moved / 240) * Math.PI * 2;
    }
  }
}

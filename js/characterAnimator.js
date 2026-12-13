// Living character & NPC animation controller for La casa de perritos de Doozie.
// Handles cartoon squash-and-stretch, smooth direction flips, autonomous room behaviors,
// proximity awareness with picture thought-bubbles, and signature interaction reactions.

import { HOUSE_ROOMS } from './dollhouseWorld.js';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

// Room-specific personality & visual icon (for non-reading 4-year-old picture bubbles)
const NPC_PROFILES = {
  doozie: {
    style: 'stroll',
    speed: 68,
    baseHover: 0,
    icon: 'corazon',
    reaction: 'twirl',
    ambientRate: 6.5,
  },
  ensueno: {
    style: 'float',
    speed: 44,
    baseHover: 20,
    icon: 'estrella-brillante',
    reaction: 'cloud-twirl',
    ambientRate: 4.8,
  },
  perricaja: {
    style: 'hop',
    speed: 86,
    baseHover: 0,
    icon: 'paleta-pintor',
    reaction: 'double-hop',
    ambientRate: 5.5,
  },
  'brillo-de-mar': {
    style: 'swim',
    speed: 58,
    baseHover: 12,
    icon: 'burbujas',
    reaction: 'bubble-spin',
    ambientRate: 5.2,
  },
  'hada-canina': {
    style: 'flutter',
    speed: 74,
    baseHover: 30,
    icon: 'flor',
    reaction: 'fairy-loop',
    ambientRate: 4.5,
  },
  musican: {
    style: 'groove',
    speed: 64,
    baseHover: 0,
    icon: 'notas',
    reaction: 'dance-groove',
    ambientRate: 4.2,
  },
  cremita: {
    style: 'scoot',
    speed: 70,
    baseHover: 0,
    icon: 'fresa',
    reaction: 'whisk-cheer',
    ambientRate: 5.8,
  },
  pixelin: {
    style: 'gamer',
    speed: 92,
    baseHover: 0,
    icon: 'mando',
    reaction: 'gamer-jump',
    ambientRate: 5.0,
  },
};

export function createPlayerAnimState() {
  return {
    walkPhase: 0,
    facingScale: 1,
    idleTime: 0,
    quirkUntil: 0,
    quirkKind: 'none',
    reactionKind: 'none',
    reactionUntil: 0,
    reactionStart: 0,
    reactionIcon: null,
  };
}

export function createNpcStates() {
  const map = new Map();
  for (const room of HOUSE_ROOMS) {
    const profile = NPC_PROFILES[room.character] || NPC_PROFILES.doozie;
    const pad = 54;
    const minX = room.bounds.left + pad;
    const maxX = room.bounds.right - pad;
    map.set(room.id, {
      roomId: room.id,
      character: room.character,
      floor: room.floor,
      profile,
      minX,
      maxX,
      x: room.hostPos.x,
      y: room.hostPos.y,
      homeX: room.hostPos.x,
      targetX: room.hostPos.x,
      facing: 1,
      facingScale: 1,
      mode: 'pause', // 'pause' | 'roam' | 'greet' | 'react' | 'notice'
      modeTimer: 1.2 + Math.random() * 2.2,
      walkPhase: Math.random() * Math.PI * 2,
      ambientTimer: 2.0 + Math.random() * profile.ambientRate,
      reactKind: profile.reaction,
      reactStart: 0,
      reactUntil: 0,
      noticingPlayer: false,
      thoughtIcon: null,
      thoughtAlpha: 0,
    });
  }
  return map;
}

export function triggerPlayerReaction(anim, kind, durationMs = 1100, icon = null) {
  const now = performance.now();
  anim.reactionKind = kind;
  anim.reactionStart = now;
  anim.reactionUntil = now + durationMs;
  anim.reactionIcon = icon;
  anim.idleTime = 0;
}

export function triggerNpcReaction(npcStates, roomId, { kind = null, durationMs = 2400, targetX = null, icon = null } = {}) {
  const npc = npcStates.get(roomId);
  if (!npc) return;
  const now = performance.now();
  npc.mode = 'react';
  npc.reactKind = kind || npc.profile.reaction;
  npc.reactStart = now;
  npc.reactUntil = now + durationMs;
  npc.thoughtIcon = icon || npc.profile.icon;
  if (typeof targetX === 'number') {
    npc.targetX = clamp(targetX, npc.minX, npc.maxX);
  }
}

export function updatePlayerAnim(anim, { walking, facing, riding, dancing, resting }, delta) {
  const now = performance.now();

  // Smooth cartoon horizontal flip (character physically squashes/turns instead of snapping)
  const targetFlip = facing < 0 ? -1 : 1;
  const flipSpeed = Math.min(1, delta * 18);
  anim.facingScale += (targetFlip - anim.facingScale) * flipSpeed;
  if (Math.abs(anim.facingScale) < 0.08) {
    anim.facingScale = Math.sign(targetFlip) * 0.08;
  }

  if (walking && !riding) {
    anim.walkPhase += delta * 12.5;
    anim.idleTime = 0;
  } else {
    anim.walkPhase = (anim.walkPhase + delta * 1.4) % (Math.PI * 200);
    if (!riding && !dancing && !resting && now >= anim.reactionUntil) {
      anim.idleTime += delta;
      // Trigger a cute periodic idle quirk every ~3.5-5.5 seconds of standing still
      if (anim.idleTime > 3.6) {
        anim.idleTime = -1.8;
        const quirks = ['tilt', 'mini-hop', 'wiggle'];
        anim.quirkKind = quirks[Math.floor(Math.random() * quirks.length)];
        anim.quirkUntil = now + 750;
      }
    } else {
      anim.idleTime = 0;
    }
  }
}

export function updateNpcStates(npcStates, state, delta, particles) {
  const now = performance.now();
  const isDancing = now < state.danceUntil;

  for (const room of HOUSE_ROOMS) {
    const npc = npcStates.get(room.id);
    if (!npc) continue;

    // Skip invisible Doozie host when player is already playing as Doozie/Both
    if (room.character === 'doozie' && (state.companion === 'doozie' || state.companion === 'both')) {
      continue;
    }

    const sameFloor = state.player.floor === room.floor && !state.elevator.riding;
    const distToPlayer = sameFloor ? Math.abs(state.player.x - npc.x) : Infinity;
    const playerInRoom = sameFloor && state.player.x >= room.bounds.left - 24 && state.player.x <= room.bounds.right + 24;
    const isReacting = now < npc.reactUntil || now < (state.hostHappyUntil.get(room.id) || 0);

    // Smoothly turn facingScale
    const flipStep = Math.min(1, delta * 13);
    npc.facingScale += (npc.facing - npc.facingScale) * flipStep;

    // Update picture thought-bubble fade
    const wantsThought = isReacting || (playerInRoom && distToPlayer < 195);
    if (wantsThought && !npc.thoughtIcon) npc.thoughtIcon = npc.profile.icon;
    npc.thoughtAlpha = clamp(npc.thoughtAlpha + (wantsThought ? delta * 4.5 : -delta * 3.2), 0, 1);
    if (npc.thoughtAlpha <= 0.01 && !wantsThought) npc.thoughtIcon = null;

    if (isReacting) {
      npc.noticingPlayer = true;
      // Face the player during reactions, and scoot closer to targetX if reacting to a room prop
      if (Math.abs(npc.targetX - npc.x) > 8) {
        const dir = Math.sign(npc.targetX - npc.x);
        npc.x = clamp(npc.x + dir * Math.min(Math.abs(npc.targetX - npc.x), npc.profile.speed * 1.45 * delta), npc.minX, npc.maxX);
        npc.facing = dir;
        npc.walkPhase += delta * 12;
      } else if (sameFloor && Math.abs(state.player.x - npc.x) > 10) {
        npc.facing = state.player.x > npc.x ? 1 : -1;
      }
      continue;
    }

    // Notice player when they enter the room & get close
    if (playerInRoom && distToPlayer < 165) {
      if (!npc.noticingPlayer) {
        npc.noticingPlayer = true;
        // Little welcoming perk-up bounce when first noticing player!
        npc.reactKind = 'perk';
        npc.reactStart = now;
        npc.reactUntil = now + 460;
        npc.thoughtIcon = npc.profile.icon;
      }
      npc.mode = 'notice';
      if (Math.abs(state.player.x - npc.x) > 14) {
        npc.facing = state.player.x > npc.x ? 1 : -1;
      }
      npc.walkPhase += delta * 3.5;
      continue;
    }
    npc.noticingPlayer = false;

    // Autonomous room life!
    npc.modeTimer -= delta;

    // Ambient room effects (gentle bubbles from Brillo de mar, sparkles from Hada Canina / Ensueño, notes from Musican)
    npc.ambientTimer -= delta;
    if (npc.ambientTimer <= 0) {
      npc.ambientTimer = npc.profile.ambientRate + Math.random() * 3.5;
      if (particles) {
        if (npc.character === 'brillo-de-mar' && particles.bubbles.length < 10) {
          particles.spawnInteractiveBubbles(npc.x + npc.facing * 22, npc.y - 68, 1);
        } else if (npc.character === 'hada-canina') {
          particles.spawnSparkles(npc.x, npc.y - 70, 3, ['#ffe57a', '#ff9cd1', '#99f2b8']);
        } else if (npc.character === 'ensueno') {
          particles.spawnSparkles(npc.x, npc.y - 78, 3, ['#d9b8ff', '#fff0a6', '#bfeaff']);
        } else if (npc.character === 'musican' && (isDancing || Math.random() < 0.55)) {
          particles.spawnEmojiBurst('notas', npc.x, npc.y - 90, 1, 55);
        }
      }
    }

    if (npc.mode === 'roam') {
      const dx = npc.targetX - npc.x;
      if (Math.abs(dx) < 6 || npc.modeTimer <= 0) {
        npc.mode = 'pause';
        npc.modeTimer = 1.6 + Math.random() * 2.8;
      } else {
        const dir = Math.sign(dx);
        const speedMult = isDancing && room.id === 'boogie' ? 1.35 : 1;
        const step = Math.min(Math.abs(dx), npc.profile.speed * speedMult * delta);
        npc.x = clamp(npc.x + dir * step, npc.minX, npc.maxX);
        npc.facing = dir;
        npc.walkPhase += delta * (npc.profile.style === 'hop' || npc.profile.style === 'gamer' ? 11.5 : 8.0);
      }
    } else {
      // Pausing at a spot (doing room activity idle animation)
      npc.walkPhase += delta * (npc.profile.style === 'groove' ? 6.5 : 3.2);
      if (npc.modeTimer <= 0) {
        npc.mode = 'roam';
        npc.modeTimer = 2.6 + Math.random() * 2.4;
        // Pick a lively target near one of their room props or open floor
        const choices = [
          room.hostPos.x,
          ...room.props.map((p) => clamp(p.x + (Math.random() > 0.5 ? 28 : -28), npc.minX, npc.maxX)),
          npc.minX + Math.random() * (npc.maxX - npc.minX),
        ];
        // Prefer somewhere at least 32px away so movement is visible
        const farChoices = choices.filter((cx) => Math.abs(cx - npc.x) > 32);
        npc.targetX = (farChoices.length ? farChoices : choices)[Math.floor(Math.random() * (farChoices.length || choices.length))];
      }
    }
  }
}

// Compute cartoon transform { offsetY, scaleX, scaleY, tilt, facingScale, glow } for player/buddy
export function computePlayerTransform(anim, { walking, riding, dancing, resting }, time) {
  const now = performance.now();
  let offsetY = 0;
  let scaleX = 1;
  let scaleY = 1;
  let tilt = 0;
  let glow = dancing;

  if (riding) {
    offsetY = Math.sin(time / 240) * 2.2;
    scaleX = 1 + Math.sin(time / 240) * 0.015;
    scaleY = 1 - Math.sin(time / 240) * 0.015;
  } else if (now < anim.reactionUntil) {
    const p = clamp((now - anim.reactionStart) / Math.max(1, anim.reactionUntil - anim.reactionStart), 0, 1);
    const kind = anim.reactionKind;
    glow = kind === 'cheer' || kind === 'twirl';
    if (kind === 'hop' || kind === 'cheer') {
      const arc = Math.sin(p * Math.PI * (kind === 'cheer' ? 2 : 1));
      const lift = Math.max(0, arc);
      offsetY = lift * (kind === 'cheer' ? 28 : 20);
      scaleX = 1 - lift * 0.1 + (1 - lift) * 0.06;
      scaleY = 1 + lift * 0.12 - (1 - lift) * 0.06;
      tilt = Math.sin(p * Math.PI * 4) * 0.11;
    } else if (kind === 'twirl') {
      const lift = Math.sin(p * Math.PI);
      offsetY = lift * 24;
      scaleX = Math.cos(p * Math.PI * 2) * (1 - lift * 0.06);
      if (Math.abs(scaleX) < 0.15) scaleX = Math.sign(scaleX || 1) * 0.15;
      scaleY = 1 + lift * 0.1;
      tilt = Math.sin(p * Math.PI * 2) * 0.1;
    } else if (kind === 'bounce-sofa') {
      const bounces = Math.abs(Math.sin(p * Math.PI * 3));
      offsetY = bounces * 26 * (1 - p * 0.35);
      scaleX = 1 + (0.5 - bounces) * 0.14;
      scaleY = 1 - (0.5 - bounces) * 0.14;
      tilt = Math.sin(p * Math.PI * 3) * 0.09;
    } else if (kind === 'elevator-enter' || kind === 'elevator-exit') {
      const arc = Math.sin(p * Math.PI);
      offsetY = arc * 16;
      scaleX = 1 - arc * 0.08;
      scaleY = 1 + arc * 0.1;
    }
  } else if (dancing) {
    const beat = time / 105;
    const bounce = Math.abs(Math.sin(beat));
    offsetY = bounce * 18;
    scaleX = 1 + (0.45 - bounce) * 0.14;
    scaleY = 1 - (0.45 - bounce) * 0.14;
    tilt = Math.sin(beat) * 0.13;
  } else if (walking) {
    // Crisp cartoon walk cycle with squash at footfall, stretch at apex, and forward lean
    const step = Math.abs(Math.sin(anim.walkPhase));
    offsetY = step * 11.5;
    const squash = (0.45 - step) * 0.13;
    scaleX = 1 + squash;
    scaleY = 1 - squash;
    tilt = 0.075 + Math.sin(anim.walkPhase) * 0.065;
  } else if (resting) {
    const breath = Math.sin(time / 480);
    offsetY = 6 + breath * 3.5;
    scaleX = 1 + breath * 0.03;
    scaleY = 1 - breath * 0.03;
    tilt = Math.sin(time / 720) * 0.05;
  } else if (now < anim.quirkUntil) {
    const rem = (anim.quirkUntil - now) / 750;
    const wave = Math.sin((1 - rem) * Math.PI);
    if (anim.quirkKind === 'mini-hop') {
      offsetY = wave * 13;
      scaleX = 1 - wave * 0.07;
      scaleY = 1 + wave * 0.09;
    } else if (anim.quirkKind === 'tilt') {
      tilt = wave * 0.16;
      scaleY = 1 + wave * 0.03;
    } else {
      tilt = Math.sin((1 - rem) * Math.PI * 4) * 0.1;
      offsetY = wave * 4;
    }
  } else {
    // Gentle living idle breathing
    const breath = Math.sin(time / 440);
    offsetY = Math.max(0, breath) * 2.2;
    scaleX = 1 - breath * 0.022;
    scaleY = 1 + breath * 0.024;
  }

  return {
    offsetY,
    scaleX,
    scaleY,
    tilt,
    facingScale: anim.facingScale,
    glow,
  };
}

// Compute cartoon transform for any room NPC host
export function computeNpcTransform(npc, { dancingHere, happy }, time) {
  const now = performance.now();
  const style = npc.profile.style;
  let offsetY = npc.profile.baseHover;
  let scaleX = 1;
  let scaleY = 1;
  let tilt = 0;
  let glow = happy;

  // Base floating/fluttering elevation for flying/swimming characters
  if (style === 'float') {
    offsetY += Math.sin(time / 520 + npc.homeX * 0.01) * 9;
    tilt = Math.sin(time / 760) * 0.07;
  } else if (style === 'flutter') {
    offsetY += Math.sin(time / 280 + npc.homeX * 0.01) * 11;
    tilt = Math.cos(time / 340) * 0.11;
  } else if (style === 'swim') {
    offsetY += Math.sin(time / 420) * 7;
    tilt = Math.cos(time / 420) * 0.08;
  }

  if (now < npc.reactUntil || happy) {
    const duration = Math.max(450, npc.reactUntil - npc.reactStart || 1800);
    const p = clamp((now - npc.reactStart) / duration, 0, 1);
    const kind = npc.reactKind || npc.profile.reaction;

    if (kind === 'perk') {
      const arc = Math.sin(p * Math.PI);
      offsetY += arc * 15;
      scaleX = 1 - arc * 0.08;
      scaleY = 1 + arc * 0.1;
      tilt += Math.sin(p * Math.PI * 2) * 0.08;
    } else if (kind === 'double-hop' || kind === 'gamer-jump') {
      const hops = Math.abs(Math.sin(time / 95));
      offsetY += hops * 24;
      scaleX = 1 + (0.45 - hops) * 0.15;
      scaleY = 1 - (0.45 - hops) * 0.15;
      tilt = Math.sin(time / 95) * 0.13;
      glow = true;
    } else if (kind === 'fairy-loop' || kind === 'cloud-twirl') {
      const spin = Math.sin(time / 120);
      offsetY += 16 + Math.abs(spin) * 18;
      scaleX = Math.cos(time / 150);
      if (Math.abs(scaleX) < 0.2) scaleX = Math.sign(scaleX || 1) * 0.2;
      scaleY = 1.07;
      tilt = spin * 0.15;
      glow = true;
    } else if (kind === 'bubble-spin' || kind === 'twirl') {
      const lift = Math.abs(Math.sin(time / 115));
      offsetY += lift * 20;
      scaleX = Math.cos(time / 170);
      if (Math.abs(scaleX) < 0.2) scaleX = Math.sign(scaleX || 1) * 0.2;
      scaleY = 1 + lift * 0.1;
      tilt = Math.sin(time / 115) * 0.12;
      glow = true;
    } else if (kind === 'dance-groove') {
      const beat = time / 88;
      const b = Math.abs(Math.sin(beat));
      offsetY += b * 20;
      scaleX = 1 + (0.45 - b) * 0.16;
      scaleY = 1 - (0.45 - b) * 0.16;
      tilt = Math.sin(beat) * 0.18;
      glow = true;
    } else {
      // whisk-cheer & default joyful wiggle
      const b = Math.abs(Math.sin(time / 92));
      offsetY += b * 19;
      scaleX = 1 + (0.45 - b) * 0.14;
      scaleY = 1 - (0.45 - b) * 0.14;
      tilt = Math.sin(time / 75) * 0.14;
      glow = true;
    }
  } else if (dancingHere) {
    const beat = time / 100;
    const b = Math.abs(Math.sin(beat));
    offsetY += b * 16;
    scaleX = 1 + (0.45 - b) * 0.14;
    scaleY = 1 - (0.45 - b) * 0.14;
    tilt = Math.sin(beat) * 0.15;
  } else if (npc.mode === 'roam') {
    const step = Math.abs(Math.sin(npc.walkPhase));
    if (style === 'hop' || style === 'gamer') {
      offsetY += step * 16;
      scaleX = 1 + (0.45 - step) * 0.15;
      scaleY = 1 - (0.45 - step) * 0.15;
      tilt += 0.08 + Math.sin(npc.walkPhase) * 0.07;
    } else if (style === 'stroll' || style === 'scoot' || style === 'groove') {
      offsetY += step * 8.5;
      scaleX = 1 + (0.45 - step) * 0.1;
      scaleY = 1 - (0.45 - step) * 0.1;
      tilt += 0.06 + Math.sin(npc.walkPhase) * 0.06;
    }
  } else {
    // Personality-specific idle room activity!
    if (style === 'groove') {
      const beat = time / 220;
      const b = Math.abs(Math.sin(beat));
      offsetY += b * 7;
      tilt = Math.sin(beat) * 0.09;
      scaleX = 1 + (0.5 - b) * 0.06;
      scaleY = 1 - (0.5 - b) * 0.06;
    } else if (style === 'gamer') {
      tilt = Math.sin(time / 190) * 0.1;
      offsetY += Math.abs(Math.sin(time / 240)) * 5;
    } else if (style === 'scoot') {
      // Gentle mixing/whisking sway
      tilt = Math.sin(time / 260) * 0.07;
      const b = Math.sin(time / 340);
      scaleX = 1 - b * 0.03;
      scaleY = 1 + b * 0.03;
      offsetY += Math.max(0, b) * 3;
    } else {
      const breath = Math.sin(time / 440 + npc.homeX * 0.01);
      offsetY += Math.max(0, breath) * 2.5;
      scaleX = 1 - breath * 0.025;
      scaleY = 1 + breath * 0.025;
    }
  }

  return {
    offsetY,
    scaleX,
    scaleY,
    tilt,
    facingScale: npc.facingScale,
    glow,
  };
}
